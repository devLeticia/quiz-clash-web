# Quiz Clash Web

Frontend for Quiz Clash: generate a quiz from any content, then battle an opponent (bot or another player via room code). Each correct answer deals damage to the opponent; wrong answers do nothing; the first to reach 0 HP loses.

## Stack

- React 19 + Vite + TypeScript, pnpm
- Tailwind CSS v4 (`@tailwindcss/vite`, theme via `@theme` in `src/index.css`)
- Motion for UI transitions, Zustand for state, React Router for routing
- Rive (`@rive-app/react-canvas`) for characters; compiled `.riv` files go in `public/rive/`, Rive CLI project will live in `rive/`

## Commands

- `pnpm dev` — dev server on http://localhost:5173
- `pnpm lint` — oxlint
- `pnpm format` / `pnpm format:check` — Prettier (sorts Tailwind classes)
- `pnpm typecheck` — `tsc -b`
- `pnpm build`

## Backend

FastAPI app at `../quiz-clash-api` (`C:\Users\letic\quiz-clash-api`), base URL from `VITE_API_URL`.

- `POST /quiz/from-topic|from-url|from-text` (JSON) and `/quiz/from-document|from-image|from-audio` (multipart) → `{ quiz_id, requested_questions, warning, questions: [{ id, question, options }] }`
- `POST /quiz/{quiz_id}/participants` → `{ access_token }` (max 2 per quiz)
- `POST /quiz/{quiz_id}/answer` (Bearer token) `{ question_id, selected_option_index }` → `{ correct }`
- `GET /quiz/{quiz_id}/results` (Bearer token)
- `POST /rooms` (Bearer token) `{ quiz_id, title }` → `{ code, token }`; `WS /rooms/{code}/ws?token=` (host passes token, guest connects without it). The 1v1 duel runs on the server (timer, answer validation, damage); the frontend only reacts to events (`src/features/duel/room.ts`, `useDuelBattle.ts`). Solo vs machine still runs client-side in `useBattle.ts`.

## Structure

- `src/pages/` routes, `src/components/` shared UI, `src/features/<domain>/` domain logic and components (quiz, battle), `src/lib/` api client and utils, `src/stores/` Zustand stores
- Import from `src` with the `@/` alias

## Design

Design handoff: `C:\Users\letic\Downloads\Quiz Clash_ Knowledge Battle\design_handoff_quiz_clash`

## Preferences

- No code comments; keep code as simple as possible
- Discuss options in chat before implementing non-trivial choices
