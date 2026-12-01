#!/usr/bin/env bash
# PostToolUse (Write|Edit): AVISA (exit 2) cuando un cambio en frontend/src/
# introduce un color escrito a pelo en vez de uno con nombre:
#   - un hexadecimal literal: #fff, #ffff, #ffffff, #ffffffff (también dentro de
#     un valor arbitrario de Tailwind, como bg-[#ff0000])
#   - una clase de paleta cruda de Tailwind: familia de color más número, con o
#     sin variante o opacidad (bg-blue-600, hover:text-red-500, border-t-zinc-200/50)
# frontend/src/index.css queda EXCEPTUADO: es la capa donde el valor literal sí
# se escribe, y una sola vez.
#
# AVISA, NO BLOQUEA. En PostToolUse el cambio ya está hecho: el exit 2 solo le
# pasa el mensaje a Claude. Hay casos legítimos; lo que se busca es que la
# desviación se vea, no que sea imposible.
#
# Solo mira el texto que el cambio INTRODUCE (`content` de Write, `new_string`
# de Edit), no el archivo entero: lo que ya estaba no vuelve a avisar en cada
# edición. ESTO ES UNA RED, NO UN CANDADO. Lo que NO ve:
#   - Colores sin número: text-white, bg-black, text-transparent, currentColor.
#   - Otras notaciones literales: rgb(), hsl(), oklch(), nombres CSS (red).
#   - Una clase armada por partes (`bg-${color}-600`) o que llega de una variable.
#   - Lo que se escriba por otra vía que no sea Write o Edit (sed, un heredoc en
#     Bash, un generador como el CLI de shadcn).
# Y puede avisar de más: un `#123` o un `#add` en un comentario o en un ancla
# tienen la misma forma que un hexadecimal.
set -uo pipefail

input=$(cat)

file=$(printf '%s' "$input" | jq -r '.tool_response.filePath // .tool_input.file_path // empty')
[ -n "$file" ] || exit 0

root=${CLAUDE_PROJECT_DIR:-$PWD}
case "$file" in
  "$root"/frontend/src/index.css) exit 0 ;;
  "$root"/frontend/src/*) ;;
  *) exit 0 ;;
esac

added=$(printf '%s' "$input" | jq -r '.tool_input.content // .tool_input.new_string // empty')
[ -n "$added" ] || exit 0

# Se trocea el texto y se mira cada trozo entero: con un grep -o sobre la línea,
# el separador que cierra una coincidencia ya no puede abrir la siguiente, y en
# "bg-blue-600 text-red-500" se perdería la segunda.

# Hexadecimal de 3, 4, 6 u 8 cifras. Al trocear, `&#123;` (entidad HTML) queda
# como `&#123`, que no empieza por # y no cuenta.
hex=$(printf '%s' "$added" \
  | tr -c '[:alnum:]#&_-' '\n' \
  | grep -E '^#([[:xdigit:]]{8}|[[:xdigit:]]{6}|[[:xdigit:]]{3,4})$')

# Utilidad de color + familia de la paleta + número de la escala, sola o detrás
# de una variante (`hover:`, `[&_svg]:`) y con opacidad o `!` opcionales.
utilidad='bg|text|border(-[xytrblse])?|outline|ring|ring-offset|inset-ring|divide|fill|stroke|from|via|to|placeholder|decoration|accent|caret|shadow|inset-shadow|drop-shadow|text-shadow'
familia='slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
paleta=$(printf '%s' "$added" \
  | tr -c '[:alnum:]:/!_-' '\n' \
  | grep -Eo "(^|[:!])($utilidad)-($familia)-(50|[1-9]00|950)(/[0-9]+)?!?$" \
  | sed -E 's/^[:!]//; s/!$//')

encontrado=$(printf '%s\n%s\n' "$hex" "$paleta" | grep -v '^$' | sort -u | paste -sd ',' - | sed 's/,/, /g')
[ -n "$encontrado" ] || exit 0

{
  echo "AVISO de color-con-nombre.sh: ${file#"$root"/} introduce colores escritos a pelo: $encontrado."
  echo "El valor con nombre está en frontend/src/index.css (tokens de :root y .dark, expuestos a Tailwind en @theme inline): usa su clase, como bg-primary, text-muted-foreground o text-destructive."
  echo "Si falta el token, se añade allí y no aquí. Si este caso es legítimo, déjalo y dilo al presentar el cambio: el aviso no bloquea nada."
} >&2
exit 2
