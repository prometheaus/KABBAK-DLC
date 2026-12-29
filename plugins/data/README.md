# Liber 777

Tree of Life correspondence tables for KABBAK: a new **777** page in the top menu
with a clickable Tree of Life on the left and the complete Liber 777 tables for
the selected key on the right. Tables only — no tarot card images or card text.

## Using it

- Click a **sephirah** (1–10) or a **path** letter (11–32) on the tree, or use the
  key list under it, to load that key's correspondences.
- **Ain, Ain Soph, Ain Soph Aur** sit in the key list above the sephirot.
- **Search every table…** (left column) filters the current key and lists every
  other key that contains the term — click a hit to jump there.
- **Full table** shows all 35 keys as one scrollable grid (262 rows).
- `◂` / `▸` step through keys in tree order. The last key you viewed is remembered.

## Why the data cannot fail to load

The tables are **embedded in `liber-777.js`**. The plugin host injects plugins
from a `blob:` URL, so relative paths inside a plugin resolve against the GUI
origin rather than the API. Embedding removes that failure mode entirely: one
script, no second request, no `/api/v1/plugins/...` dependency.

`data/` also holds the same payload as JSON and as a script, and the page uses
them only if the embedded copy is somehow absent.

## Files

```
manifest.json           plugin manifest (section id: liber-777, label: 777)
liber-777.template.js   page source with a /*__LIBER_777_DATA__*/ marker
liber-777.js            generated page (marker replaced by the tables) — shipped
liber-777.css           styling via the app's --tt-* theme tokens + fallbacks
config.json             defaultKey — which key opens first
data/liber-777.json     the tables as JSON (inspection / tooling)
data/liber-777.js       the tables as a script (window.Liber777Data)
data/build-liber-777.py generator for liber-777.js and both data files
data/LICENSE            MIT notice for the data set
changelog.json          version notes
```

## Config

`config.json` → `defaultKey` accepts the site's key numbering: `000`, `00`, `0`,
`1`–`32` (sephirot then letter paths), and `33` / `34` for the Tav and Shin
columns. Editable from the DLC Shop like other plugin configs. A key picked in
the UI is remembered in the browser; `defaultKey` wins on a fresh visit.

## Data

Generated from the [open_777](https://github.com/adamblvck/open_777) data set
(`src/constants/liber_777.js`, MIT, © Adam Blvck), a transcription of
**Liber 777** (Aleister Crowley, 1909), which is in the public domain. The same
data set supplies the tree paths already used by the app's Kabbalah section.

- `columns[]` keeps the book's own numerals and headings in book order.
- `keys{}` holds only the non-empty cells; the three veils are split out of the
  one cell the sheet uses into keys `000`, `00`, `0`. Empty cells (`...`) are
  dropped, so keys differ in length.
- Da'ath has no column of its own; it is a dashed node with a note.

## Editing or regenerating

Edit **`liber-777.template.js`**, never `liber-777.js` (it is overwritten), then:

```
python3 data/build-liber-777.py <path-to-open_777>/src/constants/liber_777.js
```

That rewrites `liber-777.js`, `data/liber-777.json` and `data/liber-777.js` from
the template. Keep `data/LICENSE` with them.
