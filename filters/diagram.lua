-- O diagrama de um comando, nas fichas dos apêndices: o comando numa linha e, embaixo,
-- uma linha que liga cada parte dele à explicação. O autor escreve as partes, e este
-- filtro desenha as linhas, sempre alinhadas:
--
--   ```{.diagram}
--   board.create('segment', [A, B], { role })
--   'segment' | o tipo: um segmento
--   [A, B] | os pais: as duas pontas
--   { role } | os atributos
--   → um segmento do JSXGraph
--   ```
--
-- sai como
--
--   board.create('segment', [A, B], { role })
--                    │        │        └─ os atributos
--                    │        └─ os pais: as duas pontas
--                    └─ o tipo: um segmento
--   → um segmento do JSXGraph
--
-- A primeira linha é o comando. Cada linha "parte | explicação" acha a parte no
-- comando, da esquerda para a direita, e põe a marca no meio dela; a explicação da
-- última parte fica em cima, a da primeira, embaixo. Uma linha que não tem "|" (o
-- "→ o que devolve", por exemplo) vai como está, no fim. As linhas do desenho ficam
-- escondidas do leitor de tela, que lê só o comando e as explicações. O estilo está em
-- styles/autoria.scss; src/site/catalog.js põe o diagrama no balão dos links.

local function escape(text)
  return (text:gsub('&', '&amp;'):gsub('<', '&lt;'):gsub('>', '&gt;'))
end

local function warn(message)
  quarto.log.warning(string.format('[diagram] %s: %s', quarto.doc.input_file or '', message))
end

-- A coluna, contada em caracteres (e não em bytes), em que fica a posição `byte`.
local function column(text, byte)
  return utf8.len(text:sub(1, byte - 1))
end

local function draw(code, parts, rest)
  -- A coluna da marca de cada parte: o meio da parte, achada depois da anterior.
  local marks = {}
  local from = 1
  for _, part in ipairs(parts) do
    local first, last = code:find(part.text, from, true)
    if not first then
      warn(string.format('a parte "%s" não está em "%s"', part.text, code))
      return nil
    end
    local width = utf8.len(part.text)
    table.insert(marks, column(code, first) + (width - 1) // 2)
    from = last + 1
  end

  local hidden = function(text) return '<span aria-hidden="true">' .. text .. '</span>' end
  local lines = { '<span class="diagram-code">' .. escape(code) .. '</span>' }
  for i = #parts, 1, -1 do
    local art = ''
    for j = 1, i - 1 do
      art = art .. string.rep(' ', marks[j] - utf8.len(art)) .. '│'
    end
    art = art .. string.rep(' ', marks[i] - utf8.len(art)) .. '└─ '
    table.insert(lines, hidden(art) .. escape(parts[i].label))
  end
  for _, line in ipairs(rest) do table.insert(lines, escape(line)) end
  return '<pre class="diagram"><code>' .. table.concat(lines, '\n') .. '</code></pre>'
end

function CodeBlock(block)
  if not block.classes:includes('diagram') then return nil end
  local code, parts, rest = nil, {}, {}
  for line in (block.text .. '\n'):gmatch('(.-)\n') do
    if not code then
      code = line
    elseif line:find(' | ', 1, true) then
      local text, label = line:match('^(.-) | (.*)$')
      table.insert(parts, { text = text, label = label })
    elseif line:match('%S') then
      table.insert(rest, line)
    end
  end
  if not code or not quarto.doc.is_format('html') then return nil end
  local html = draw(code, parts, rest)
  return html and pandoc.RawBlock('html', html) or nil
end
