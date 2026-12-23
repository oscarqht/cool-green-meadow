# cool-green-meadow

Created with Alpha Bro.

## Develop locally

With Node.js 22.12 or later, run `npm ci` and `npm run dev`.
Run `npm run build` to create the static site in `dist/`, then `npm run preview` to check it locally.

## Deploy to Vercel

Import the repository in Vercel and use the repository root. The Vite preset is set in `vercel.json`; use its default build command (`npm run build`) and output directory (`dist`). No environment variables or backend are required.
