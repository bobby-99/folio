# Folio · Study Journal

Folio is a private-by-default, browser-local study planner for fresher Java backend and AI-adjacent interviews. Start on **Today**, open **Continue studying**, then use the three planned blocks for focused work, independent problem solving and interview recall.

## Run locally

1. Unzip the source archive and open a terminal in the **folio** directory.
2. Run the following command with Python 3.

```sh
python3 -m http.server 8000 --directory dist
```

3. Open `http://localhost:8000`. On Windows, `py -m http.server 8000 --directory dist` also works.

Plain HTML, CSS and JavaScript modules keep the complete application static. The same files run on localhost, Vercel or a GitHub Pages repository path. There are no runtime packages, accounts or API keys to configure.

## Project tree

```text
folio/
  README.md
  vercel.json
  .github/workflows/pages.yml
  tools/prepare_release.py
  tools/focus.test.mjs
  dist/
    index.html
    style.css
    app.js
    engine.js
    icons.js
    focus.js
    focus-page.js
    session-model.js
    study-view.js
    manifest.webmanifest
    sw.js
    assets/
      mark.svg
      fonts/google-sans-latin.woff
      fonts/OFL.txt
      icon-192.png
      icon-512.png
      woodland.webp
      woodland-mobile.webp
    data/
      desk.json
      backend.json
      ai.json
      dsa.json
      questions.json
```

`dist/` is the editable website source and the publish directory. `engine.js` handles dates, review intervals, validation, Markdown and plan generation. `app.js` connects those functions to the views, dialogs and storage. The supplied source archive is portable across hosts.

## What changed in the roadmap

- **Preserved all 79 original numbered IDs.** The original *Roadmap 1: Backend & Full-Stack Engineering* and its November sprint adaptation are the base. Deep infrastructure, legacy Java, full-stack and data-engineering branches remain available beyond the sprint.
- **Put PostgreSQL practice first.** The seven-part SQL plan and practice history prioritize join cardinality, NULLs, self-joins, GROUP BY and HAVING. The schedule proceeds to Java weaknesses, Spring, an independent project, delivery and mock interviews.
- **Added 0.6 Operating systems and 10.4 Finance API.** The first fills a foundations gap. The second makes the existing capstone a trackable independent milestone. Jenkins appears alongside GitHub Actions.
- **Added three independent collections.** The original referenced companion roadmaps 2 and 3, which were never supplied. The AI roadmap, DSA collection and interview bank are newly curated. They contain 24 AI topics, 172 linked problems across 19 patterns, and 160 interview cards across nine domains.
- **Adapted the daily budget.** The original long-term estimate used three hours. Folio starts with the 90-minute commitment from your prep conversations and a 30-minute cumulative recall block. December 19, 2026 is a self-imposed target. Both settings are editable.

## Skill trees, focus sessions and analytics

The backend and AI roadmaps use recursive `children` arrays. Each branch and leaf has a stable ID and a title. Branches contain children and may include named source links. A leaf is a single study skill. The roadmap search includes descendant titles. Open a matching topic to see the relevant branches expanded. A parent topic's original checklist is its exit check. Existing topic progress, notes and saved checks carry over. Individual skill completion lives in the parent record's `skills` array and is included in JSON backups.

Open **Focus** in the main navigation. Choose **Pomodoro** to count down or **Open timer** to count up. The defaults are 25 minutes of focus, a 5-minute short break, and a 15-minute long break after four complete Pomodoros. Change all four values in **Timer settings**, and optionally enable the end chime. A completed countdown offers the next mode. Start each focus or break when you are ready. Finishing early saves the time spent and leaves the round count unchanged.

During a running focus session, mark a topic or problem Done, check a roadmap skill, tick an exit check or daily plan block, or rate a review. **This session** lists the item and local time, with a link back to the item. Unchecking in the same session removes its credit. Rechecking counts once. A backdated solve belongs to the problem’s history. Work from past completed sessions stays attached to them. Breaks, pauses and work completed before tracking began earn no new session credit.

**Study time** sums active study intervals across local dates. The chart covers today and the preceding six days. **Session history** shows duration, pauses and the recorded work for each session. Expand a session for details or filter to focus sessions or breaks. Older sessions retain their existing durations.

You can navigate the journal or use other tabs while the clock runs. The tab that started or resumed it controls the time. Closing or refreshing that tab pauses the session. After an abrupt termination, the timer recovers its last saved heartbeat. The clock saves about every ten seconds, when recording work, and when the tab goes into the background. Timer ownership uses Web Locks on HTTPS or localhost. The bundled Google Sans font is available offline. Its license is in `dist/assets/fonts/OFL.txt`.

**Study rhythm** shows recorded focus time today and over the last seven days, progress toward the daily budget, recent finished focus sessions and a 16-week calendar. Dates use local midnight, including sessions spanning two days. Breaks and paused intervals are excluded. Switch between **Time** and **Activity**, then select a square for daily totals. Arrow keys move between dates. Old study actions stay available in Activity. Timed history starts with the first recorded session.

The home screen reads a compact, generated `desk.json` index. The full section data loads when opened. Smaller responsive images serve phone screens. The service worker caches the full collections after the first online load.

## How the planner works

**Today and Weekly plan.** Each day gets a budgeted focus topic, a practice item and a recall block. The weekly forecast shows up to seven study days before the current target. With a past target it continues as a rolling plan. SQL comes first, followed by Java, Spring and project work. Shorter deadlines compress these stages. The practice slot includes AI on every sixth day of a seven-day cycle. Completing an item changes the pool used for future suggestions. Today's plan stays stable while you study. Task checkmarks record completed time blocks independently of topic mastery.

**Roadmaps and DSA.** Expand a branch to see individual topics, status, checklist, links and notes. Filter by group, status or bookmark. DSA includes difficulty filtering, solved-date entry, notes and a revisit flag. Selecting Done records today's solved date for a problem with no existing date. Edit the date to backfill earlier work.

**Interview bank.** Each card opens with a short answer and an expandable deeper answer. Mock interview shuffles the current filtered question set without repeats. AI flashcards use the AI/ML domain. The daily recall block offers roughly one card per five planned minutes. Start review in Revision to work through all items currently due across collections.

**Spaced repetition.** Hard schedules tomorrow. The first Medium schedules three days ahead, and the first Easy schedules seven. Subsequent Medium and Easy ratings grow the previous interval by 1.6× and 2.3×, respectively, with minimums of two and seven days and a maximum of 365. Explicit flags bring an item forward to today. The due queue includes overdue dates. Day boundaries follow the device's local calendar.

**Progress.** The home page counts Done items per section. Study activity includes finishing a daily block, checking a learning objective, recording progress or rating recall. A streak can continue from yesterday until today's first action. Historical completion is left for you to record. The initial three review suggestions come from earlier Java and SQL practice. Opening Folio alone earns no streak day.

**Markdown notes.** Use headings, bullets, **bold**, *italic*, inline code and fenced code blocks. Preview displays this safe Markdown subset. Note edits save as you type.

**Offline.** Open the site online and look in Journal settings for “Available offline on this device.” The application, artwork and four datasets are then cached. External documentation and problem pages require connectivity. An installed PWA can open as a standalone app where the browser supports it. Use HTTPS for deployment or localhost for development.

**Backups.** Open the B avatar or the footer's Journal settings button. Export JSON includes progress records, notes, bookmarks, ratings, dates, activity, daily plans and settings, skill checks, timer preferences, focus sessions and the items logged in them. Imported running sessions open paused. Older backups that predate the timer preserve the current focus history. Import validates the backup and asks before replacing the current journal. Use export/import when moving browsers, changing the site address, or before clearing browser data. Browser storage limits and private browsing can affect persistence.

## Deploy to Vercel

1. Put this folder's contents in a Git repository and push it to your Git host.
2. In Vercel, choose **Add New → Project**, then import the repository.
3. Use the repository root as the root directory. Select the **Other** preset, leave the build command empty and set **Output Directory** to `dist`. The included `vercel.json` sets the static output.
4. Choose **Deploy**. A short suggested project name is `bobby-folio`, which would give `bobby-folio.vercel.app` if available. Use the exact URL Vercel assigns.
5. Open Today, then Journal settings. If transferring from another address, import your progress backup.

[Official Vercel build settings](https://vercel.com/docs/builds/configure-a-build)

## Deploy to GitHub Pages

1. Create a GitHub repository named `folio`. For a free personal account, use a public repository for Pages. The website source and bundled study content will be visible to visitors. Your personal notes and progress stay in each browser.
2. Push the supplied files to its `main` branch, including `.github/workflows/pages.yml`.
3. Open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Open **Actions → Publish Folio to GitHub Pages → Run workflow**, select `main`, and run it. Later pushes publish automatically.
5. Open the deployment URL shown in **Settings → Pages**. The suggested address is `<your-github-username>.github.io/folio/`. Relative asset paths and hash routes work under the repository prefix.

[GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Edit or extend the content

1. Open a JSON file under `dist/data/`. Duplicate a complete neighboring entry to retain its schema. Keep IDs unique across all four files and keep an existing ID stable to preserve its saved history.
2. For a roadmap topic, set `id`, `title`, `group`, numeric `phase`, `difficulty`, a short exit `checklist`, a recursive `children` array of skill nodes, and two or three named HTTPS `resources`. Put items in their desired display order. Preserve the numbered IDs for original backend topics.
3. For a problem, set `id`, `title`, `group`, `difficulty`, and its HTTPS `url`. Arrange each pattern in Easy, Medium, Hard order. Progress and notes belong in local storage.
4. For a question, set `id`, `group`, `title`, `answer`, `deeper`, `difficulty` and a list of `tags`. Add a question to the **AI & ML** domain for inclusion in the AI flashcard deck.
5. Run the release helper, preview the change locally, and redeploy.

```sh
python3 tools/prepare_release.py
```

Run the timer regression checks with `node --test tools/focus.test.mjs` using Node 22. The helper also walks every nested node, validates its ID and source links, regenerates the Today index, then updates the offline cache version. If you add a new asset file, also list it in `dist/sw.js`. Existing tabs finish with their current cache. Close all Folio tabs and reopen online to activate an updated release. Edit the ordered `stages` in `engine.js` to change the sprint's selected topics.

## Content references

Roadmap entries carry direct resource links and DSA entries link to the original problems. Interview responses are original summaries and practice scenarios. Core references include [PostgreSQL](https://www.postgresql.org/docs/current/), [Java language specification](https://docs.oracle.com/javase/specs/), [Spring Framework](https://docs.spring.io/spring-framework/reference/), [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110), [OWASP](https://owasp.org/Top10/), [scikit-learn](https://scikit-learn.org/stable/common_pitfalls.html), [Hugging Face Learn](https://huggingface.co/learn), [Spring AI](https://docs.spring.io/spring-ai/reference/) and [MLflow](https://mlflow.org/docs/latest/).
