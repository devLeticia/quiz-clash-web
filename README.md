# Quiz Clash Web

Frontend for Quiz Clash — generate a quiz from any content and battle an opponent with your answers.

## Setup

Requires Node 20+ and pnpm.

```bash
pnpm install
cp .env.example .env
pnpm dev
```

The app runs at http://localhost:5173 and expects the [Quiz Clash API](../quiz-clash-api) at `VITE_API_URL`.

## Scripts

| Command          | Description                         |
| ---------------- | ----------------------------------- |
| `pnpm dev`       | Start the dev server                |
| `pnpm build`     | Type-check and build for production |
| `pnpm lint`      | Lint with oxlint                    |
| `pnpm format`    | Format with Prettier                |
| `pnpm typecheck` | Type-check with `tsc`               |

## Testing screens

- To play without spending LLM tokens, run the API with `FAKE_QUIZ=true` (see the API README).
- In `pnpm dev`, open the end screens directly: `/preview/victory`, `/preview/defeat`, `/preview/draw` or `/preview/rival-left`.
