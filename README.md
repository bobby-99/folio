# Folio

A browser-local study journal for backend engineering, DSA, and interview prep.

## What you can do

- **Plan** your day with study, practice, and recall blocks.
- **Learn** Core Java under the Learn tab, with Java 21 examples, output checks and practice tasks.
- **Focus** with an editable Pomodoro cycle, live progress bar or open timer.
- **Practice** with backend and AI roadmaps, a DSA tracker, and an interview question bank.
- **Interview prep** under Practice contains subject-based questions and problems.
- **Revise** with spaced repetition, Markdown notes, and saved solutions.

Progress stays in your browser. Use **Journal settings → Export JSON** to back it up or move it to another device.

## Run locally

```sh
python3 -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000).

Folio uses HTML, CSS, JavaScript modules, and JSON. GitHub Pages serves `dist/` directly. There’s no backend or build step.

## Add an interview prep subject

Create a data module in `dist/prep/` using `sql.js` as the schema. Register its subject ID, display name and loader in `dist/interview-prep.js`, then include the module in the asset list in `dist/sw.js`. Keep subject and entry IDs stable so saved review progress remains linked to its entries.

Run `python tools/prepare_release.py` after editing assets to refresh the offline cache version.
