-- Blocos didáticos. O autor escreve o que o trecho é; este filtro põe o rótulo visível
-- e junta dicas e soluções num grupo que fica fechado até o leitor pedir.
-- Dois blocos têm rótulo (decisões E3, de 2026-11-12, e E15, de 2026-11-19, do
-- livro-base):
--   ::: {.objective} ... :::     o objetivo; o que é preciso saber antes é uma frase dele,
--                                "Antes de começar: ...", que este filtro põe à parte,
--                                com o título "Pré-Requisitos" (com o rótulo acima do
--                                texto; desde 2026-12-06)
--   ::: {.note title="Cuidado"} ... :::     uma observação, com o título que o
--                                trecho pedir; sem título, "Observação"
-- O título de um enunciado do Quarto ("Definição 1.1") é o Quarto que põe; aqui, só a
-- marca .run-in no enunciado, quando o rótulo vai na linha do texto.
-- Uma pergunta para conferir é um exercício do Quarto, ::: {#exr-nome}, como o exercício
-- com dica e o resolvido (E15).
-- E as partes que se abrem, dentro de um exercício ou de um exemplo:
--   ::: {.hint} ... :::   ::: {.solution} ... :::      (decisão E15, de 2026-11-19)
-- O Quarto também tem um ambiente .solution, do tipo da demonstração, que deixaria o
-- texto à vista: por isso este filtro roda antes dele (`at: pre-ast`, em _quarto.yml).
-- Rodar antes também quer dizer: rodar antes dos outros filtros do projeto (macros,
-- fórmulas comentadas, applets), que recebem as abas já montadas.
--
-- Veio do livro-base na fase 7 do plano de migração. Os blocos do
-- livro de antes da fase 7 da migração (.bloco-*, .dica, .solucao, .resposta, #exrr-…),
-- os três de antes que o livro-base tinha (.prerequisites, .interaction, .pitfall, que
-- saíram de lá em 2026-11-25) e os avisos do Quarto (.callout-…) não têm filtro nem
-- estilo: tests/check-site.mjs dá erro num capítulo que os use, porque uma .solucao,
-- por exemplo, sairia com a solução à vista.
--
-- Duas escolhas valem para o livro todo, em _quarto.yml, e podem ser trocadas num
-- trecho com um atributo no div que o envolve (é assim que Autoria de capítulos e
-- componentes/blocos.qmd mostram as outras formas):
--   reveal: tabs | inline | steps | accordion      como dicas e soluções aparecem
--   block-labels: run-in | above                   rótulo na frase ou em linha própria

local options = { reveal = 'tabs', labels = 'above' }

local labels = {
  objective = 'Objetivo',
  note = 'Observação',
}

-- A segunda parte do objetivo: o título dela e a frase que a abre no texto do autor.
local prerequisites_label = 'Pré-Requisitos'
local prerequisites_lead = { 'Antes', 'de', 'começar:' }

-- Os tipos de enunciado do Quarto (o prefixo do rótulo: #def-nome) e os enunciados que
-- um trecho com escolha própria já marcou.
local theorem_types = { thm = true, lem = true, cor = true, prp = true, cnj = true, def = true, exm = true, exr = true, alg = true }
local marked_theorems = {}

local reveal_classes = { 'hint', 'solution' }
local letters = 'abcdefghijklmnopqrstuvwxyz'

local function raw(html)
  return pandoc.RawBlock('html', html)
end

local function escape(text)
  return (text:gsub('&', '&amp;'):gsub('<', '&lt;'):gsub('>', '&gt;'):gsub('"', '&quot;'))
end

-- ---------- Rótulos ----------

-- O rótulo do bloco: o de `title`, se o autor escreveu um, ou o da classe.
local function label_of(div)
  for _, class in ipairs(div.classes) do
    if labels[class] then return div.attributes.title or labels[class] end
  end
end

local function label_para(label)
  return pandoc.Para({ pandoc.Span({ pandoc.Str(label) }, pandoc.Attr('', { 'block-label' })) })
end

-- Um trecho com escolha própria já passou por aqui: o bloco começa pelo rótulo ou, no
-- objetivo, pelas partes.
local function is_labeled(div)
  local first = div.content[1]
  if first and first.t == 'Div' and first.classes:includes('objective-part') then return true end
  local inline = first and (first.t == 'Para' or first.t == 'Plain') and first.content[1]
  return inline and inline.t == 'Span' and inline.classes:includes('block-label')
end

local function is_space(inline)
  return inline ~= nil and (inline.t == 'Space' or inline.t == 'SoftBreak')
end

-- Onde começa a frase "Antes de começar:" no parágrafo, ou nil.
local function lead_at(inlines)
  for i = 1, #inlines - 2 * (#prerequisites_lead - 1) do
    local found = true
    for k, word in ipairs(prerequisites_lead) do
      local at = i + 2 * (k - 1)
      if inlines[at].t ~= 'Str' or inlines[at].text ~= word or (k > 1 and not is_space(inlines[at - 1])) then
        found = false
        break
      end
    end
    if found then return i end
  end
end

local function trimmed(inlines)
  while is_space(inlines[1]) do inlines:remove(1) end
  while is_space(inlines[#inlines]) do inlines:remove(#inlines) end
  return inlines
end

-- "retas paralelas e..." -> "Retas paralelas e...": o texto deixa de continuar uma
-- frase e passa a começar uma parte. Uma fórmula no começo fica como está.
local wrappers = { Link = true, Emph = true, Strong = true, Span = true, Underline = true, Quoted = true }

local function capitalize(inlines)
  local first = inlines[1]
  if not first then return end
  if first.t == 'Str' then
    first.text = pandoc.text.upper(pandoc.text.sub(first.text, 1, 1)) .. pandoc.text.sub(first.text, 2)
  elseif wrappers[first.t] then
    capitalize(first.content)
  end
end

local function objective_part(label, blocks)
  local content = pandoc.Blocks({ label_para(label) })
  content:extend(blocks)
  return pandoc.Div(content, pandoc.Attr('', { 'objective-part' }))
end

-- O objetivo em duas partes, cada uma com o seu título: o que vem antes da frase
-- "Antes de começar:" e o que vem depois dela (o resto do parágrafo e o que o autor
-- escreveu embaixo, como uma lista). Sem a frase, só a primeira parte.
local function split_objective(div, label)
  local goal, needs = pandoc.Blocks({}), nil
  for _, block in ipairs(div.content) do
    local at = not needs and (block.t == 'Para' or block.t == 'Plain') and lead_at(block.content)
    if needs then
      needs:insert(block)
    elseif at then
      local head = trimmed(pandoc.Inlines({ table.unpack(block.content, 1, at - 1) }))
      local tail = trimmed(pandoc.Inlines({ table.unpack(block.content, at + 2 * #prerequisites_lead - 1) }))
      if #head > 0 then goal:insert(pandoc[block.t](head)) end
      needs = pandoc.Blocks({})
      if #tail > 0 then
        capitalize(tail)
        needs:insert(pandoc[block.t](tail))
      end
    else
      goal:insert(block)
    end
  end
  div.content = pandoc.Blocks({ objective_part(label, goal) })
  if needs and #needs > 0 then div.content:insert(objective_part(prerequisites_label, needs)) end
end

-- Um enunciado do Quarto (::: {#def-nome}) com o rótulo na linha do texto ganha a
-- marca .run-in; acima do texto, a forma da folha, fica como está.
local function mark_theorem(div, style)
  local kind = div.identifier:match('^(%a+)%-')
  if not (kind and theorem_types[kind]) or marked_theorems[div.identifier] then return nil end
  marked_theorems[div.identifier] = true
  if style ~= 'run-in' then return nil end
  div.classes:insert('run-in')
  return div
end

local function add_label(div, style)
  local label = label_of(div)
  if not label then return mark_theorem(div, style) end
  if is_labeled(div) then return nil end
  div.attributes.title = nil

  local first = div.content[1]
  if style == 'run-in' and first and (first.t == 'Para' or first.t == 'Plain') then
    -- Na mesma linha do texto, como o título de uma definição.
    first.content:insert(1, pandoc.Space())
    first.content:insert(1, pandoc.Span({ pandoc.Str(label .. '.') }, pandoc.Attr('', { 'block-label', 'run-in' })))
  elseif div.classes:includes('objective') then
    split_objective(div, label)
  else
    div.content:insert(1, label_para(label))
  end
  return div
end

-- ---------- Dicas e soluções ----------

local function reveal_class(block)
  if block.t ~= 'Div' then return nil end
  for _, class in ipairs(reveal_classes) do
    if block.classes:includes(class) then return class end
  end
end

-- Cada solução fica com as dicas escritas antes dela. Dicas sem solução depois
-- formam uma unidade só de dicas.
local function units_of(items)
  local units, pending = {}, {}
  for _, item in ipairs(items) do
    if item.class == 'hint' then
      table.insert(pending, item.content)
    else
      table.insert(units, { hints = pending, solution = item.content })
      pending = {}
    end
  end
  if #pending > 0 then table.insert(units, { hints = pending }) end
  return units
end

-- As partes que o leitor pode abrir, na ordem: cada dica ao lado da sua solução. Só
-- há número quando ele distingue alguma coisa.
local function parts_of(items)
  local units = units_of(items)
  local with_hints, with_solution = 0, 0
  for _, unit in ipairs(units) do
    if #unit.hints > 0 then with_hints = with_hints + 1 end
    if unit.solution then with_solution = with_solution + 1 end
  end

  local parts, hint_number, solution_number = {}, 0, 0
  for _, unit in ipairs(units) do
    if #unit.hints > 0 then
      hint_number = hint_number + 1
      table.insert(parts, { label = with_hints > 1 and ('Dica ' .. hint_number) or 'Dica', hints = unit.hints })
    end
    if unit.solution then
      solution_number = solution_number + 1
      table.insert(parts, { label = with_solution > 1 and ('Solução ' .. solution_number) or 'Solução', content = unit.solution })
    end
  end
  return parts
end

-- "Dica" -> "Dica a"; "Dica 2" -> "Dica 2a".
local function lettered(label, i)
  return label .. (label:match('%d$') and '' or ' ') .. letters:sub(i, i)
end

local function details(title, content, name)
  local blocks = pandoc.Blocks({ raw(string.format('<details class="reveal"%s><summary>%s</summary>', name and (' name="' .. name .. '"') or '', escape(title))) })
  blocks:extend(content)
  blocks:insert(raw('</details>'))
  return blocks
end

-- O que uma parte mostra quando aberta. Uma dica só: o texto dela. Várias: uma
-- sanfona (Dica a, Dica b...) ou, em `steps`, uma de cada vez, a pedido.
local function part_content(part, id, style)
  if not part.hints then return part.content end
  if #part.hints == 1 then return part.hints[1] end

  local blocks = pandoc.Blocks({})
  for i, hint in ipairs(part.hints) do
    if style == 'steps' then
      blocks:insert(raw(string.format('<div class="reveal-step"%s>', i > 1 and ' hidden' or '')))
      blocks:extend(hint)
      blocks:insert(raw('</div>'))
    else
      blocks:extend(details(lettered(part.label, i), hint))
    end
  end
  if style == 'steps' then
    blocks:insert(raw(string.format('<button type="button" class="reveal-next" data-total="%d">Mais uma dica (2 de %d)</button>', #part.hints, #part.hints)))
  end
  return blocks
end

local group_count = 0

-- Um grupo de dicas e soluções seguidas.
local function reveal_group(items, style)
  group_count = group_count + 1
  local id = 'reveal-' .. group_count
  local parts = parts_of(items)
  local blocks = pandoc.Blocks({})

  -- Fora do site (PDF): tudo à vista, com o nome em negrito.
  if not quarto.doc.is_format('html') then
    for _, part in ipairs(parts) do
      if part.hints and #part.hints > 1 then
        for i, hint in ipairs(part.hints) do
          blocks:insert(pandoc.Para({ pandoc.Strong({ pandoc.Str(lettered(part.label, i) .. '.') }) }))
          blocks:extend(hint)
        end
      else
        blocks:insert(pandoc.Para({ pandoc.Strong({ pandoc.Str(part.label .. '.') }) }))
        blocks:extend(part.hints and part.hints[1] or part.content)
      end
    end
    return blocks
  end

  -- Sanfona: um item embaixo do outro, com o <details> do navegador.
  if style == 'accordion' then
    for _, part in ipairs(parts) do
      blocks:extend(details(part.label, part_content(part, id, style), id))
    end
    return blocks
  end

  -- Abas que se recolhem: uma linha de botões e, embaixo, o que foi aberto. `inline`
  -- e `steps` usam o mesmo HTML, com outra aparência (styles/blocks.scss).
  local buttons = {}
  for i, part in ipairs(parts) do
    buttons[i] = string.format(
      '<button type="button" class="reveal-tab" id="%s-tab-%d" aria-expanded="false" aria-controls="%s-%d">%s</button>',
      id, i, id, i, escape(part.label))
  end
  blocks:insert(raw(string.format('<div class="reveals%s">\n<div class="reveal-tabs">%s</div>',
    style == 'inline' and ' inline' or '', table.concat(buttons))))
  for i, part in ipairs(parts) do
    blocks:insert(raw(string.format(
      '<div class="reveal-panel" id="%s-%d" role="group" aria-labelledby="%s-tab-%d" data-label="%s" hidden>',
      id, i, id, i, escape(part.label))))
    blocks:extend(part_content(part, id, style))
    blocks:insert(raw('</div>'))
  end
  blocks:insert(raw('</div>'))
  return blocks
end

local function group_reveals(blocks, style)
  local out, items = pandoc.Blocks({}), {}

  local function close_group()
    if #items > 0 then
      out:extend(reveal_group(items, style))
      items = {}
    end
  end

  for _, block in ipairs(blocks) do
    local class = reveal_class(block)
    if class then
      table.insert(items, { class = class, content = block.content })
    else
      close_group()
      out:insert(block)
    end
  end
  close_group()
  return out
end

-- ---------- Escolhas do livro e de um trecho ----------

local function read_options(meta)
  if meta.reveal then options.reveal = pandoc.utils.stringify(meta.reveal) end
  if meta['block-labels'] then options.labels = pandoc.utils.stringify(meta['block-labels']) end
end

-- ::: {reveal="accordion"} ou ::: {block-labels="run-in"}: vale para o que está dentro.
local function scoped(div)
  local reveal, label_style = div.attributes.reveal, div.attributes['block-labels']
  if not reveal and not label_style then return nil end
  div.attributes.reveal, div.attributes['block-labels'] = nil, nil
  return div:walk({
    Div = label_style and function(inner) return add_label(inner, label_style) end or nil,
    Blocks = reveal and function(blocks) return group_reveals(blocks, reveal) end or nil,
  })
end

return {
  { Meta = read_options },
  { Div = scoped },
  { Div = function(div) return add_label(div, options.labels) end },
  { Blocks = function(blocks) return group_reveals(blocks, options.reveal) end },
}
