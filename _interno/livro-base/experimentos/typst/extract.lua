-- Junta todos os elementos Math de um documento, um por linha de JSON.
local out = {}
function Math(m) out[#out+1] = { mode = m.mathtype, tex = m.text } end
function Pandoc(doc)
  local f = io.open(os.getenv('MATH_OUT'), 'a')
  for _, m in ipairs(out) do f:write(pandoc.json.encode(m), '\n') end
  f:close()
end
