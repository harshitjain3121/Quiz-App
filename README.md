# QuizApp (React + Vite)

A clean, responsive Quiz application built with React, React Router, and Vite.

## Features
- Clean, mobile‑first UI with Inter font and glassmorphism styling
- Load questions from Open Trivia DB API or local JSON
- One question at a time, four options
- Progress bar and per‑question 30s timer (auto‑lock on expire)
- Prevent next without selection (Skip supported)
- Score tracking with results summary and restart
- Persistent best score via localStorage
- Accessibility: ARIA labels, focus outlines, keyboard navigation

## Quick Start
```bash
npm install
npm run dev
```
Visit the local URL printed by Vite.

## Routes
- `/quiz` – main quiz flow (supports `?amount=5..10&difficulty=easy|medium|hard&source=local`)
- `/results` – summary after completion

## Data Sources
- API: Open Trivia DB via `fetchTrivia` with timeout and error handling
- Local: `public/questions.json` via `loadLocal`

## Project Structure
- `src/routes/Quiz.jsx` – quiz state and flow
- `src/routes/Results.jsx` – results view
- `src/components/*` – presentational components
- `src/lib/triviaService.js` – data fetching + normalization
- `src/data/questions.json` – sample dev questions (also copied in `public/` for build)
- `src/index.css` – design system utilities and components CSS

## Build & Deploy
```bash
npm run build
npm run preview
```
Deploy `dist/` to Netlify, Vercel, or GitHub Pages. Ensure `public/questions.json` is served for local mode.

## Architecture Notes
- Functional components + hooks (`useState`, `useEffect`, `useMemo`)
- State kept in `Quiz.jsx` then passed into components via props
- Defensive UX for loading, error, and empty states
- Animations via CSS transitions and keyframes

## Accessibility
- Buttons and options are keyboard accessible
- ARIA roles/labels on question group, progress, and timer outputs
- Visible focus outlines on interactive elements

## License
MIT
