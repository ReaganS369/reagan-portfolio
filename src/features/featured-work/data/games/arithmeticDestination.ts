/** @format */

import type { GameBlock, ProjectTrailer } from '../gameDeepDive';

const ART = '/builds/arithmetic-destination/v1';

/**
 * Arithmetic Destination, the new version 1 (Dec 2026), shown on the same page
 * as the 2023 student build. Facts from its design document (26 Dec 2026) and
 * hand-over notes (27 Dec 2026). Level pictures are frames of real gameplay
 * from the trailer; the tutorial and level list are captures of 23 Dec. Left
 * out on purpose: the hero shop's prices, store and legal papers.
 */
export const ARITHMETIC_TRAILER: ProjectTrailer = {
  src: '/media/videos/games/arithmetic-destination-trailer-v1.mp4',
  poster: `${ART}/key-art-16x9.webp`,
  aspect: '16/9',
  length: '32 s',
  duration: 'PT32S',
  uploadDate: '2026-12-28',
  note: 'The new version, with real gameplay. No sound',
};

const shot = (file: string, label: string, alt: string) => ({ src: `${ART}/${file}.webp`, label, alt: `Arithmetic Destination: ${alt}`, w: 810, h: 1440 });

export const ARITHMETIC_DESTINATION_NEW: GameBlock[] = [
  {
    kind: 'gallery',
    id: 'pj-new',
    title: 'The new version',
    kicker: 'Rebuilt · 2026',
    frame: 'none',
    lede: 'The student game had 11 levels made by hand. The new version keeps the idea, a sum moves the hero, and rebuilds everything around it: levels made by rules, ten worlds, twenty heroes, stars and a guided tutorial. It is in testing and not released yet.',
    items: [
      shot('type-a-sum', 'Type a sum', 'level 8 in Space Station, with an empty box waiting for a digit'),
      shot('reach-the-portal', 'Reach the portal', 'the hero throws a hat after stopping on the portal'),
      shot('level-ice-planet', 'Ice Planet, level 228', 'an Ice Planet board where 8 minus 2 moves the hero six tiles'),
      shot('level-jungle-ruins', 'Jungle Ruins, level 341', 'a Jungle Ruins board with a sum of three numbers'),
      shot('level-volcano', 'Volcano, level 439', 'a Volcano board where 203 minus 199 makes four'),
      shot('level-desert-temple', 'Desert Temple, level 528', 'a Desert Temple board with sandstone walls'),
      shot('level-deep-sea', 'Deep Sea, level 850', 'a Deep Sea board with water tiles and coral'),
      shot('trap-pit', 'A pit', 'a hero falls into a pit in a puff of dust'),
      shot('twenty-heroes', 'Twenty heroes', 'all twenty heroes in a grid, each on a tile of a different world'),
      shot('tutorial', 'The tutorial', 'the tutorial counts the tiles and a hand shows the next key'),
      shot('levels-screen', 'The level list', 'the level list with stars, and level 27 up next'),
    ],
  },
  {
    kind: 'steps',
    id: 'pj-loop',
    title: 'Look, count, type, go',
    kicker: 'Core loop',
    lede: 'The maths is the control, not a quiz that stops the game. If you can work out the sum, you can move.',
    items: [
      { title: 'Look', body: 'The portal is five tiles to the right. Walls, water and traps are in between.' },
      { title: 'Count', body: 'No number on the board tells you the distance. Counting is part of the game.' },
      { title: 'Type', body: 'One digit in each box: 2 + 3, 1 + 4 or 9 − 4 all work. A see-through hero shows where you will land.' },
      { title: 'Go', body: 'Tap = and the hero is there at once. A minus answer goes the other way.' },
      { title: 'Turn', body: 'With empty boxes the same key switches between left and right, and up and down.' },
    ],
  },
  {
    kind: 'cards',
    id: 'pj-traps',
    title: 'Blockers and traps',
    kicker: 'Mechanics',
    lede: 'Blockers stop you but never hurt. Traps end the try, even when you only pass over them, so the whole path matters and not just the landing. Every level has one path that is safe.',
    items: [
      { title: 'Wall and water', tag: 'Blockers', body: 'A move into a wall is refused. Water stops the hero on the tile before it, which a clever player can use as a brake.' },
      { title: 'Spikes, pit and lava', tag: 'Always deadly', body: 'Each has its own shape, so they can be told apart without colour.' },
      { title: 'Electric', tag: 'From level 101', body: 'A beam that goes on and off in a rhythm of 2.6 seconds. Choose the moment to tap =.' },
      { title: 'Crushing wall', tag: 'From level 126', body: 'Trembles for three seconds, then shuts once and stays shut.' },
      { title: 'Spinner', tag: 'From level 351', body: 'Glides along a marked path, one tile a second.' },
      { title: 'Chaser', tag: 'From level 451', body: 'Sleeps until you stop close by, wakes after five seconds and comes one step at a time.' },
    ],
  },
  {
    kind: 'cards',
    id: 'pj-worlds',
    title: 'Ten worlds of 100 levels',
    kicker: 'Levels',
    lede: 'A new world changes the look, never what the player has learned. After level 1,000 the worlds start again with new levels.',
    columns: 4,
    items: [
      { title: '1 · Space Station', body: 'Navy stone and stars. Matches the logo.' },
      { title: '2 · Crystal Cave', body: 'Violet crystals in the walls.' },
      { title: '3 · Ice Planet', body: 'Frozen blocks under a night sky.' },
      { title: '4 · Jungle Ruins', body: 'Mossy stones and vines.' },
      { title: '5 · Volcano', body: 'Dark rock and a glowing crater.' },
      { title: '6 · Desert Temple', body: 'Carved sandstone and pyramids.' },
      { title: '7 · Robot Factory', body: 'Steel blocks and gears.' },
      { title: '8 · Cloud Kingdom', body: 'White blocks and castles.' },
      { title: '9 · Deep Sea', body: 'Coral, fish and a turtle.' },
      { title: '10 · Dragon Castle', body: 'Torches and a shy dragon.' },
    ],
  },
  {
    kind: 'changes',
    id: 'pj-changes',
    title: 'What changed since 2023',
    kicker: 'Design decisions',
    labels: ['Student version', 'New version'],
    items: [
      { topic: 'Typing a sum', from: 'Free typing, up to four digits, on an empty line.', to: 'One box for each digit. The boxes show how long the sum is, and a typing mistake is fixed with one tap.' },
      { topic: 'Distance counters', from: 'Four numbers showed the free tiles in each direction.', to: 'Only in the tutorial. When a counter shows the answer, a child copies it. Now they count.' },
      { topic: 'Changing direction', from: 'A hidden rule: press = on an empty display.', to: 'The key itself shows X ⇄ Y when there is no sum to send.' },
      { topic: 'Speed', from: 'A move took about 0.7 seconds.', to: 'The hero counts as landed at once and the hop only follows. With a timer running, waiting felt like the game stealing time.' },
      { topic: 'Levels', from: '11 made by hand.', to: 'Made from the level number by tested rules. The same number gives the same board on every phone.' },
      { topic: 'A wrong way', from: 'Could leave the hero stuck.', to: 'Only a trap or the clock ends a level. If no sum can reach the portal, the game offers “Go back”.' },
      { topic: 'Spike death', from: 'A red splash.', to: 'Gone, because it could look like blood. Losing is now a cartoon: dust, stars and smoke.' },
    ],
  },
  {
    kind: 'gdd',
    id: 'pj-gdd',
    title: 'Game design document',
    kicker: 'New version, adapted for reading',
    lede: 'The rules and reasons behind the new version, shortened. Difficulty figures come from a test program that plays like a child, not from real children.',
    sections: [
      {
        title: 'Goals',
        bullets: [
          'Feel fast: the next sum can be typed while the hop is still playing',
          'Feel fair: every trap is easy to see before you move',
          'Feel clever: a shorter way or a quicker sum is the reward',
          'Feel safe: losing is funny, never scary, and there is no blood',
        ],
      },
      {
        title: 'What it trains',
        table: {
          head: ['Skill', 'How'],
          rows: [
            ['Quick sums', 'Every move needs one, and a level needs several'],
            ['Working backwards', 'The distance comes first, then the numbers that make it'],
            ['Minus numbers', '1 − 5 is −4, so the hero goes left'],
            ['Directions', 'X is left and right, Y is up and down, as on a graph at school'],
            ['Planning', 'Count, compare the paths, then move'],
          ],
        },
      },
      {
        title: 'Rules of a move',
        bullets: [
          'Only an exact stop on the portal wins. Go too far and the hero slides past and bounces back',
          'Multiply and divide come before plus and minus, and a fraction is rounded up at the end',
          'A move into a wall or off the board is refused. A wrong sum should teach, not punish',
          'Traps count on every tile the hero passes, not only where they land',
        ],
      },
      {
        title: 'How a level is made',
        body: 'Every level has points for how hard it is: each sum, each distance and each trap costs some. The generator places the hero and the portal, then closes the cheapest path again and again until the level costs what it should.',
        bullets: [
          'Two or three paths that cost about the same, so there is a real choice',
          'At least one path never meets a trap',
          'Everything that does nothing is taken away again',
          'A solver checks every level. If it cannot be won in time, it is thrown away',
          'The idea of comparing paths comes from Reagan’s notes of July 2025',
        ],
      },
      {
        title: 'One new thing at a time',
        body: 'Something new arrives about every 25 levels, never two things together. Every hundredth level is a boss, and the ten levels after it are easier again.',
        table: {
          head: ['Level', 'New'],
          rows: [
            ['1', 'Plus, with the sign already filled in'],
            ['26', 'Spikes'],
            ['51', 'Minus, which opens left and down'],
            ['101', 'Electric beams'],
            ['151', 'Times'],
            ['176', 'Divide'],
            ['251', 'Two-digit numbers, such as 52 − 47'],
            ['301', 'Water'],
            ['326', 'Three numbers in one sum'],
            ['401', 'Lava'],
            ['526', 'A wall that comes and goes'],
          ],
        },
      },
      {
        title: 'Stars and difficulty',
        bullets: [
          'One star for the portal, one for no mistakes, one for a third of the time left',
          'One star is enough to go on. A missing star comes with a tip',
          'Easy, Normal and Hard change only the time, so friends can compare the same board',
          'A parent or teacher can choose a single sign, such as plus only',
        ],
      },
      {
        title: 'Tutorial',
        body: 'Eight short steps that teach by doing: one idea, one message, one key. There is no timer, and help appears after ten seconds without progress, before a child gives up but not before they have thought.',
      },
      {
        title: 'Heroes',
        body: 'Twenty heroes, from Explora the explorer to a panda, a robot and a friendly ghost. They look, move and lose differently but play exactly the same, so no child loses because they like the ninja best. Some open with stars, some are extras. All levels are free, with no ads.',
      },
      {
        title: 'Look and sound',
        bullets: [
          'The floor is quiet and the traps are bright',
          'Never colour alone: X is cyan with ← →, Y is gold with ↑ ↓',
          'Boards were checked in grey and at the size of a phone tile',
          'Move sounds are the softest, because a child hears them hundreds of times',
          'The losing tune ends on a hopeful note',
        ],
      },
      {
        title: 'Technical design',
        bullets: [
          'The level maker and the solver are plain C# without Unity, so thousands of levels can be tested quickly',
          '50,000 levels were checked twice, with all traps on, and no broken level was found',
          'A test program plays the real game in Unity with real taps on three screen shapes',
          'The rules never wait for the animation, so fast typing cannot break a move',
          'Playing works offline. No account, no ads and no tracking',
        ],
      },
    ],
  },
  {
    kind: 'next',
    id: 'pj-next',
    title: 'Where the new version stands',
    kicker: 'Next steps',
    items: [
      { title: 'Endless Run', state: 'built', body: 'Ten worlds, twenty heroes, all traps, tutorial, stars and the level list are in the game.' },
      { title: 'Final test round', state: 'testing', body: 'Automatic tests again, then a real phone: touch, speed and sound.' },
      { title: 'Children', state: 'planned', body: 'The real test. All win rates so far come from a program whose thinking times are guesses.' },
      { title: 'Multiplayer', state: 'planned', body: 'One to four players take turns on one phone, one sum each, on the same board.' },
      { title: 'Explorer', state: 'planned', body: 'Walk from board to board, find three crystals and open the portal. Hearts take the place of the clock.' },
    ],
  },
];
