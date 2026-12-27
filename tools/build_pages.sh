#!/bin/sh
# Brauzer versiyasi: docs/ papkasiga yig'iladi, GitHub Pages shu yerdan ko'rsatadi
set -e
cd "$(dirname "$0")/../app"
OUT=$(mktemp -d)
WEB_BASE=/Fitcheck npx expo export --platform web --output-dir "$OUT"
rm -rf ../docs/_expo ../docs/assets
cp -r "$OUT"/. ../docs/
sed -i 's/<html lang="en">/<html lang="uz">/' ../docs/index.html
# kompyuterda telefon kengligida, o'rtada ko'rinsin
sed -i 's|</head>|<style>@media (min-width:600px){body{background:#0b1f1a}#root{max-width:460px;margin:0 auto;transform:translateZ(0)}}</style></head>|' ../docs/index.html
cp ../docs/index.html ../docs/404.html   # ichki sahifalar yangilanganda ham ochilsin
touch ../docs/.nojekyll                  # _expo papkasi yashirilmasin
rm -rf "$OUT"
