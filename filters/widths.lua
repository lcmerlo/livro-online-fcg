-- Larguras de figuras e quadros, numa escrita só (pedidos de 2026-12-07):
--   ::: {.figure-note #fig-nome width="50%" caption-width="80%"}
--   []{.board name="plane" width="50%"}
-- 50% é metade da coluna de texto do computador, como 0.5\textwidth no LaTeX. A largura
-- vira um tamanho fixo, em rem (--text-width, em styles/tokens.scss): cresce com o
-- tamanho do texto escolhido no painel de acessibilidade e só encolhe onde não cabe,
-- como no celular. Mais de 100% só tem efeito num bloco mais largo que o texto
-- (.column-page-right, até 140%). Sem width, a figura tem 70% (styles/page.scss) e o
-- quadro, 85% (styles/applet.scss); sem caption-width, a legenda tem a largura da
-- figura. Outra unidade (px, rem, em) gera um aviso e é ignorada, e tests/check-site.mjs
-- a acusa como erro.
-- Roda antes do Quarto (at: pre-ast, em _quarto.yml), que faz de um bloco #fig- uma
-- figura, e antes de filters/applet.lua, que prepara os quadros.

local properties = {
  ['figure-note'] = { width = '--figure-width', ['caption-width'] = '--caption-width' },
  board = { width = '--board-width' },
}

local function warn(message)
  quarto.log.warning(string.format('[widths] %s: %s', quarto.doc.input_file or '', message))
end

-- "50%" -> "calc(var(--text-width) * 0.5)"; outra escrita -> nil.
local function size(value)
  local percent = value:match('^%s*(%d+%.?%d*)%s*%%%s*$')
  if percent then return string.format('calc(var(--text-width) * %g)', tonumber(percent) / 100) end
end

local function convert(element)
  for class, names in pairs(properties) do
    if element.classes:includes(class) then
      for name, property in pairs(names) do
        local value = element.attributes[name]
        if value then
          element.attributes[name] = nil
          local converted = size(value)
          if converted then
            local style = element.attributes.style
            element.attributes.style = (style and (style .. '; ') or '') .. property .. ': ' .. converted
          else
            warn(string.format('%s="%s" em .%s não foi lido: escreva em %%, como %s="50%%"', name, value, class, name))
          end
        end
      end
      return element
    end
  end
end

return {
  { Span = convert, Div = convert },
}
