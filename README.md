<p><img src="public/icon.svg" width="88" alt="Tok the beetle"></p>

# Kids Tech Arena Namibia

Children in Grade 1 to 7 learn to code, wire and build on the screen, in places they know, and grow good manners on the way. No kit to buy.

**Free for everyone**, to learn or to manage classes. Sign in with a Google account.

## Open it: [kids-tech-arena-namibia.web.app](https://kids-tech-arena-namibia.web.app)

If that address does not open, use the copy on GitHub: [fmsabisai.github.io/kids-tech-arena-namibia](https://fmsabisai.github.io/kids-tech-arena-namibia/). Both show the same classes. It runs in the browser on phones, tablets and computers, so there is nothing to install.

![A learner's home page](docs-src/img/map.png)

## What is inside

- **Code Trail:** 48 puzzles in eight places, from Sossusvlei to Windhoek
- **Build Arena:** ten machines and a free invention, in 3D, with virtual Arduino, ESP32, Pico and micro:bit boards
- **Pattern Studio:** drawing with code
- **Good Ways:** ten good habits
- **For teachers:** classes, login cards, register, marks and a plan for every lesson
- **For parents:** what the child made this week, a question for supper, and a daily time limit

## Guides (PDF)

| Guide | For |
|---|---|
| **[Teacher Guide](public/docs/Tech-Arena-Teacher-Guide.pdf)** | Anyone who runs a class, club or family group |
| [Parent Guide](public/docs/Tech-Arena-Parent-Guide.pdf) | Parents and guardians |
| [Learner Guide](public/docs/Tech-Arena-Learner-Guide.pdf) | Children, with a grown-up to help |

## Children's privacy

First names only. No photos, no adverts, and children cannot write to each other. [What we keep](https://kids-tech-arena-namibia.web.app/privacy.html).

## Licence

Free to use. See [LICENSE.md](LICENSE.md).

## For developers

| Path | What it is |
|---|---|
| `public/` | The app. Plain JavaScript, no build step |
| `firestore.rules` | Who may read and write what |
| `tests/` | Every puzzle and build is solved, and the rules and sign-in flows are checked |
| `docs-src/`, `tools/` | Sources of the PDF guides and their pictures |

```sh
npm install
npm start        # open it on this computer
npm test         # needs Java and the Firebase CLI
npm run docs     # rebuild the PDF guides
npm run deploy   # Firebase hosting and rules
```

A push to `main` updates the GitHub Pages copy.
