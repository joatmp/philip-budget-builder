#!/usr/bin/env bash
set -e
OUT=philip-budget-builder.zip
rm -f "$OUT"
zip -r "$OUT" index.html styles.css app.js README.md LICENSE package.json
echo "Created $OUT"