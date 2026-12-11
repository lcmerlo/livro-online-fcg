#!/bin/bash
# Copia os rascunhos, que ficam fora do git (.gitignore), para o repositório privado
# lcmerlo/livro-fcg-rascunhos, a cópia de segurança deles no GitHub:
#   ./copiar-rascunhos.sh        (de qualquer pasta; o comando acha a raiz do livro)
#
# Copia rascunhos/, applets/rascunhos/ e _quarto-rascunhos.yml, cada um no mesmo caminho
# de lá, e grava um commit só se algo mudou. Um arquivo apagado aqui sai da cópia, mas
# continua no histórico de lá. Ficam de fora o .DS_Store e as pastas *_files/, que o
# Quarto gera. Só lê os rascunhos: nada muda neste repositório. Como recuperar: o
# README.md de lá.
#
# A cópia diária, no computador do autor: o agendador do macOS, o launchd, roda este
# comando todo dia ao meio-dia, pelo arquivo
# ~/Library/LaunchAgents/local.livro-fcg.copiar-rascunhos.plist. Se o Mac estiver
# dormindo nessa hora, a cópia sai quando ele acordar; se estiver desligado ou sem
# internet, aquele dia fica sem cópia. Cada execução fica anotada, com a data, em
# ~/Library/Logs/copiar-rascunhos.log: "Copiado…", "Nada mudou desde a última cópia" ou
# o erro. O arquivo do agendador fica fora do git, como os rascunhos: num computador
# novo, é preciso criá-lo de novo. Para desligar a cópia diária:
#   launchctl bootout gui/$(id -u)/local.livro-fcg.copiar-rascunhos
#   rm ~/Library/LaunchAgents/local.livro-fcg.copiar-rascunhos.plist

set -euo pipefail

REPO=https://github.com/lcmerlo/livro-fcg-rascunhos.git
cd "$(dirname "$0")"
LIVRO=$(pwd)

for item in rascunhos applets/rascunhos _quarto-rascunhos.yml; do
  if [ ! -e "$item" ]; then
    echo "Falta $item na pasta do livro: nada foi copiado." >&2
    exit 1
  fi
done
# Uma pasta de rascunhos sem nenhum .qmd é mais provavelmente um acidente que o fim dos
# rascunhos: não esvazia a cópia.
if ! compgen -G "rascunhos/*.qmd" > /dev/null; then
  echo "rascunhos/ não tem nenhum .qmd: nada foi copiado." >&2
  exit 1
fi

COPIA=$(mktemp -d)
trap 'rm -rf "$COPIA"' EXIT

if ! git clone --quiet --depth 1 "$REPO" "$COPIA" 2>/dev/null; then
  echo "Não foi possível baixar $REPO (sem internet ou sem acesso ao GitHub): nada foi copiado." >&2
  exit 1
fi
cd "$COPIA"

mkdir -p rascunhos applets/rascunhos
rsync -a --delete --exclude .DS_Store --exclude '*_files/' "$LIVRO/rascunhos/" rascunhos/
rsync -a --delete --exclude .DS_Store "$LIVRO/applets/rascunhos/" applets/rascunhos/
cp "$LIVRO/_quarto-rascunhos.yml" _quarto-rascunhos.yml

git add -A
if git diff --cached --quiet; then
  echo "Nada mudou desde a última cópia."
  exit 0
fi

contar() { git diff --cached --no-renames --name-only --diff-filter="$1" | wc -l | tr -d ' '; }
novos=$(contar A)
alterados=$(contar M)
apagados=$(contar D)

git commit --quiet -m "Cópia de $(date '+%Y-%m-%d %H:%M')"
git push --quiet origin HEAD:main

echo "Copiado para github.com/lcmerlo/livro-fcg-rascunhos (arquivos novos: $novos; alterados: $alterados; apagados: $apagados)."
if [ "$apagados" -gt 0 ]; then
  echo "Saíram da cópia (continuam no histórico de lá):"
  git show --no-renames --name-only --diff-filter=D --format= HEAD | sed 's/^/  /'
fi
