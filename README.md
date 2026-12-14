# bisaat

Chausar – the royal Indian cross-and-circle board game, as an offline Expo (React Native) app.

- Modes: Classic, Quick Match, Vs Computer, Local, Team Battle 2v2, Challenges, Tournament, Story
- Long dice (pasa) or cowrie shells; computer players at three levels
- 7 languages: English, हिन्दी, Español, Français, Português, Deutsch, 日本語

## Run

```bash
npm install
npx expo start
```

Tests: `npx jest` · Typecheck: `npx tsc --noEmit` · Lint: `npx expo lint`

Artwork in `assets/images` is cut from the reference sheets in `assets/source` by `scripts/slice-assets.py`.
Release signing files (`.secrets/`, `credentials.json`) are kept out of the repository.
