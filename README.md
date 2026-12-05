# Folio

A browser-local study journal for backend engineering, DSA, and interview prep.

## What you can do

- **Plan** your day with study, practice, and recall blocks.
- **Learn** Core Java under the Learn tab, with Java 21 examples, output checks and practice tasks.
- **Focus** with an editable Pomodoro cycle, live progress bar or open timer.
- **Practice** with backend and AI roadmaps, a DSA tracker, and an interview question bank.
- **Revise** with spaced repetition, Markdown notes, and saved solutions.

Progress stays in your browser. Use **Journal settings → Export JSON** to back it up or move it to another device.

## Run locally

```sh
python3 -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000).

Folio uses HTML, CSS, JavaScript modules, and JSON. GitHub Pages serves `dist/` directly. There’s no backend or build step.
