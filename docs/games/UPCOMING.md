# Upcoming games

Games that are planned but not built yet. On the site they show as the
**"In the works"** block on `/builds/game-development`: poster cards with a
CSS-drawn motif (no images), pitch, concept, facts and a status chip, plus a
data strip (count · engines · platforms). There are no detail pages. The grid
is at most three across, so 3–6 planned games fill whole rows; together with
the active builds the games page shows up to about 6 games. The data is in
`src/features/featured-work/data/upcomingGames.ts`.

Source: the NNGTW Studio site, `nngtwS/src/lib/data/content.ts` → `plannedGames`
(July 2026 preview build). The studio site calls this section "Coming Soon".

| # | Game | Genre | Platforms | Engine | Status | Notes |
|---|------|-------|-----------|--------|--------|-------|
| 1 | [On Earth](./on-earth.md) | Narrative exploration | PC · XR | Unreal Engine | Planned | Older studio site called it an island survival game, so the pitch needs confirming |
| 2 | [Bored Zombie](./bored-zombie.md) | Casual comedy | Mobile · PC | Unity | Planned | Most consistent concept across site versions |
| 3 | [The Vastness](./the-vastness.md) | Space exploration | PC · VR | Unreal Engine | Planned | Older studio site called it a fantasy MMO, so the pitch needs confirming |

Active games (Arithmetic Destination, King Summon) already have full build
pages in `projectsData.tsx`, so they are not listed here.

## Next steps

| Game | Next step | Who |
|------|-----------|-----|
| On Earth | Choose one pitch: "contemplative post-human walk" (current) or "island survival" (old site). Then make one real concept sketch. | Reagan |
| Bored Zombie | Write a one-page loop (one day = one level?) and pick the first three "mundane" tasks. | Reagan |
| The Vastness | Choose one pitch: VR space drift (current) or fantasy multi-race MMO (old site). Check whether VR-first is realistic for the team. | Reagan |
| All | Add real concept art when it exists (`art` field). No AI art and no stock photos. | Reagan |

## Also on the NNGTW site but not games

The studio's /games page also has a **"Beyond Games: Gamified Life Apps"**
section (`nngtwS/src/lib/data/life-apps.ts`). It has three pillars with no
product names yet: *Habit & Routine* (In Exploration), *Learning & Curiosity*
(In Exploration) and *Wellness & Focus* (In Research). These are not on the
portfolio. Add them only once a pillar becomes a named product.

## How to add a game

1. Add an entry to `UPCOMING_GAMES` in
   `src/features/featured-work/data/upcomingGames.ts`:
   ```ts
   {
     slug: 'my-game',            // kebab-case, matches the doc filename
     title: 'My Game',
     genre: 'Puzzle platformer',
     platforms: ['PC', 'Mobile'],
     engine: 'Unity',
     pitch: 'One sentence, about 70–90 characters.',
     concept: 'Two short sentences on the idea.',   // optional
     motif: 'grid',              // optional: 'horizon' | 'routine' | 'stars' | 'grid'
     status: 'planned',          // 'planned' | 'concept' | 'prototyping'
     studio: 'NNGTW Studio',     // optional
     // art: { src: '/…', alt: '…' }  // optional, REAL concept art only
   },
   ```
   Order in the array = order on the page. The card, the count in the
   section header and the section numbering update automatically.
2. Copy one of the per-game docs (e.g. `bored-zombie.md`) to
   `docs/games/my-game.md` and fill it in.
3. Add a row to the table above.
4. **When it gets a real build:** add it to `projectsData.tsx` as a normal
   game project (it then gets a full page and a row in the games list),
   delete it from `UPCOMING_GAMES`, and move its doc's open questions into the
   project's case study.
