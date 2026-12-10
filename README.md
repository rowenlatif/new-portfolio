# Rowen Latif — Portfolio

Personal portfolio of Rowen Latif, creative technologist and product designer.

**Live site:** [rowenlatif.com](https://rowenlatif.com)

## Overview

The site presents selected product design and engineering work through interactive case studies, alongside a gallery of creative projects. Each case study is built as its own page with custom components, such as animated data visualizations, scroll-driven reels, flip books and embedded prototypes, so the work can be shown rather than only described.

### Case studies

| Project | Route |
| --- | --- |
| IBM: data visualization and agentic AI | `/ibm` |
| Tencent | `/tencent` |
| Perplexity | `/perplexity` |
| CineCircle | `/cinecircle` |
| SeeFood | `/seefood` |
| SelfServe | `/selfserve` |
| Kappa Theta Pi | `/kappa-theta-pi` |
| Creative gallery | `/creative` |
| About | `/about` |

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router)
- [React 19](https://react.dev)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS 4](https://tailwindcss.com)
- Hosted on [Vercel](https://vercel.com)

## Project structure

```
src/
├── app/           # Routes: one folder per case study, plus about and creative
│   └── api/       # Development-only endpoint for arranging the creative gallery
├── components/    # Interactive, reusable components used across case studies
└── fonts/         # Self-hosted typefaces
public/
├── images/        # Project imagery
└── videos/        # Project videos and screen recordings
```

## Running locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Deployment

Every push to `main` deploys automatically to [rowenlatif.com](https://rowenlatif.com) through Vercel.

## License

© Rowen Latif. All rights reserved. The code is shared for viewing; the design, writing, images and videos may not be reused without permission.
