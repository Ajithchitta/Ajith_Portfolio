# Ajith_Portfolio

Personal portfolio of **Ajith Reddy Chitta**, ML & Generative AI Engineer.
Built with **React + Vite**, with a 3D robot made in **Three.js** whose head follows your cursor.

## Run it locally (http://localhost:3000)

Needs Node.js 18 or newer (`node -v` to check; install from https://nodejs.org).

```bash
npm install      # first time only
npm run dev      # starts http://localhost:3000 and opens your browser
```

Other commands:

```bash
npm run build    # production build into dist/
npm run preview  # serve the production build on http://localhost:3000
```

## Pip, the robot

- `src/components/Robot.jsx` — the 3D Pip: waddling, ball, footprints, catch game, doodles, sparkles, night cap, snow
- `src/components/PipDock.jsx` — the corner dock: Ask Pip chat, guided tour, faces, sound toggle, mini Pip
- `src/components/PlayBar.jsx` — the toys under Pip's stage
- `src/pip/knowledge.js` — how Ask Pip answers questions (uses only the content in `src/data.js`)
- `src/components/MiniPip.jsx` — the flat mini Pal (walks along the bottom as you scroll, peeks into sections)
- Wardrobe (👕 in the dock): hard hat, headphones, bow tie — remembered per visitor
- Voice (🗣️ in the dock): Pal reads his lines aloud with the browser's built-in speech
- Preview tricks: add `?night=1`, `?party=1` or `?snow=0` to the URL

## Turning on the optional features (in `src/data.js`)

- `now` — the yellow "Now" note in the Hello section; edit the lines any time
- `testimonials` — add real quotes (with permission) and a "Kind words" section appears
- `timeline` — the career ribbon at the top of "The Work"
- Contact form — sends to your email through FormSubmit (free). The very first message triggers a
  confirmation email from FormSubmit; click its link once and every later message arrives normally.

- `medium: 'your-username'` — shows your three latest Medium posts in a Writing section
- `goatcounter: 'your-code'` — free visit stats from https://www.goatcounter.com
- Project screenshots: put an image in `src/assets/`, import it at the top of `data.js`, and add `image: myImage` to that project

## Editing content

All text (about, experience, projects, skills, certifications, contact) lives in
`src/data.js`. Edit that file and the page updates.

- `src/components/Robot.jsx` — the 3D robot and its head tracking
- `src/components/Hero.jsx` — the first screen
- `src/components/Sections.jsx` — About, Experience, Projects, Skills, Contact
- `src/styles.css` — all styling

## Deploying

Pushing to `main` runs `.github/workflows/main.yml`, which builds the site and
publishes `dist/` to GitHub Pages. In the repo's **Settings → Pages**, the source
must be set to **GitHub Actions**.

## Search engines

`public/robots.txt`, `public/sitemap.xml` and the structured data in `index.html` point at
`https://ajithchitta.github.io/Ajith_Portfolio/`. If you move to a custom domain, update those URLs
(and the `og:` tags in `index.html`).
