# iHeart InstantSearch UI Demo

React/Vite demo using Algolia InstantSearch with a custom multi-query search client.

## Behavior

- First page only:
  - Query 1 retrieves 1 boosted top result.
  - Query 2 retrieves the remaining results.
  - Duplicate hits are removed by `objectID`.
  - Query 1 uses:
    - `optionalFilters: ["live.markets.country:AU<score=1>"]`
    - `enableReRanking: false`

- Page 2 and beyond:
  - Falls back to standard Algolia InstantSearch behavior.
  - The UI still renders the first hit as Top result and the remaining hits as Search results.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Update `.env` with your real index name.

## Expected schema

- `name`: title
- `img`: image URL
- `type`: one of `track`, `album`, `episode`, `artist`, `podcast`, `playlist`
