# The Encore - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    ENCORE_REPORT=src/content ENCORE_OUT=. STRICT=1 python3 src/build.py
    ENCORE_OUT=. python3 src/og.py <source count>

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
Datasets (`*-moments.json`, `*-numbers.json`) become /moments/ and /numbers/, each also published as JSON.\nThe hub's stage lives in `app.js` and `style.css` (`.en`). Sound starts only after a click.\n`og.py` needs Pillow.\n