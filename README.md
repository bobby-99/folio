# Folio

A browser-local study journal for backend engineering, DSA, and interview prep.

[Open Folio](https://bobby-99.github.io/folio/) · [Project documentation](docs/PROJECT.md)

## What you can do

- **Plan** your day with study, practice, and recall blocks.
- **Focus** with a named Pomodoro or open timer, then review your session history and study analytics.
- **Practice** with backend and AI roadmaps, a DSA tracker, and an interview question bank.
- **Revise** with spaced repetition, Markdown notes, and saved solutions.

Progress stays in your browser. Use **Journal settings → Export JSON** to back it up or move it to another device.

## Run locally

```sh
python3 -m http.server 8000 --directory dist
```

Open [localhost:8000](http://localhost:8000).

Folio uses HTML, CSS, JavaScript modules, and JSON. GitHub Pages serves `dist/` directly. There’s no backend or build step.
