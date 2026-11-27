# Glass stories

Local pages that show every Glass element, so you can see and try them without starting an app. Not part of the published package.

## Start

You need Node 20.19+ or 22.12+ (Vite 7).

```bash
git clone git@github.com:hands-on-leipzig/glass.git   # once
cd glass
npm install                                            # once, and after package.json changes
npm run dev
```

Open [http://localhost:6006](http://localhost:6006). If port 6006 is taken, Vite picks the next free one and prints it in the terminal. Stop with `Ctrl+C`.

Edits in `styles/` and `components/` show up on save.

## Pages

| Page | Address | Shows |
|------|---------|-------|
| Catalog | `/` | List of all stories |
| Buttons | `/stories/buttons.html` | Button inventory: today's looks per app vs. the Glass standard |
| Elemente | `/stories/elements.html` | Page tabs, filter chips, Ja/Nein switch, fields, cards, lists, settings rows, alerts, modal, dropdown, drag and drop, brand text |

Both story pages have a light/dark switch at the top.

## Add a story

1. Add `stories/<name>.html`. For live components, mount a Vue file from `src/` like `stories/elements.html` does.
2. List it in `src/stories.js` so it shows in the catalog.
3. Add it to `build.rollupOptions.input` in `vite.config.js`.

## Static build

```bash
npx vite build --config playground/vite.config.js
```

Writes to `playground-dist/`, which you can open from any static host.
