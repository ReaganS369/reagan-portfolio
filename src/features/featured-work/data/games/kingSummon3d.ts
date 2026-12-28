/** @format */

import type { GameBlock, ProjectTrailer } from '../gameDeepDive';

const ART = '/builds/kingsummon/3d';

/**
 * King Summon 3D: the 2026 rebuild of KingSummon, shown on the same page as
 * the 2024 thesis game. Facts from its design document (version 4, 26 Dec
 * 2026) and the version 2 project notes. The screenshots are frames of real
 * game footage from the trailer, so a few carry a trailer word. Left out on
 * purpose: prices, the shop and pass plans, and revenue notes.
 */
export const KING_SUMMON_3D_TRAILER: ProjectTrailer = {
  src: '/media/videos/games/king-summon-3d-trailer-v1.mp4',
  poster: `${ART}/poster.webp`,
  aspect: '16/9',
  length: '56 s',
  duration: 'PT56S',
  uploadDate: '2026-12-28',
  note: 'King Summon 3D, with sound. The story shots are rendered in Blender; 0:38 to 0:52 is real footage from the first 3D build',
};

const shot = (file: string, label: string, alt: string) => ({ src: `${ART}/${file}.webp`, label, alt: `King Summon 3D: ${alt}`, w: 1600, h: 900 });

export const KING_SUMMON_3D: GameBlock[] = [
  {
    kind: 'gallery',
    id: 'pj-3d',
    title: 'King Summon 3D',
    kicker: 'The rebuild · 2026',
    lede: 'The thesis game, rebuilt from the ground up in 3D. The street-game heart is the same: get your King home while the other team hunts him. New here is the secret. In a team match only the King’s own side knows who he is. It runs as an Android and Windows test build and is not released.',
    items: [
      shot('king-leaves-safe-zone', 'The King slips out', 'the hidden King leaves the safe zone while the castle gate is still shut'),
      shot('bandit-closing-in', 'A Bandit closes in', 'a red Bandit runs at the King on a village path'),
      shot('shield-carries-home', 'Saved by the home shield', 'the first touch breaks the shield and carries the King back to the start zone'),
      shot('caught-you-were-the-king', 'Caught', 'the player is caught in a trap and the game reveals “You were the King!”'),
      shot('merged-king-at-castle', 'The merged King arrives', 'a giant King reaches the castle after a knight has joined him'),
      shot('journey-sun-desert', 'King’s Journey, Sun Desert', 'the King and two knights follow footprints across the desert'),
      shot('journey-frost-pass', 'King’s Journey, Frost Pass', 'the King beside a snowy pine and a wall of ice blocks'),
      shot('journey-haunted-moor', 'King’s Journey, Haunted Moor', 'the King follows green footprints across a purple moor'),
    ],
  },
  {
    kind: 'steps',
    id: 'pj-loop',
    title: 'Who is the King?',
    kicker: 'Core loop',
    lede: 'A Classic match lasts up to five minutes, then the teams swap sides. Best of three.',
    items: [
      { title: 'Learn the secret', body: 'One Runner is the King. His team sees the crown. The Bandits do not.' },
      { title: 'Tease', body: 'The castle gate is shut at first. Run out, grab pick-ups and pull the Bandits about. The first touch only sends you home.' },
      { title: 'Make the run', body: 'The gate opens. Everyone goes at once, and the King hides in the crowd.' },
      { title: 'Summon the King', body: 'A knight who reaches the castle merges into the King. He grows, and now everyone knows who he is.' },
      { title: 'Get home', body: 'The King still has to walk in himself. Every two seconds he switches between defending and attacking.' },
    ],
  },
  {
    kind: 'cards',
    id: 'pj-cast',
    title: 'Fourteen characters',
    kicker: 'Characters',
    columns: 2,
    ratio: '3/1',
    lede: 'Seven for each side, on one shared skeleton. In team matches they all play the same. In the story mode, six knights each have one power.',
    items: [
      { title: 'The King team', body: 'Leo the young King, Bram, Pip, Juno, Tilda, Dot and Rook. Round heads, light clothes and smooth capes.', image: { src: `${ART}/king-team.webp`, alt: 'The seven King-team characters in blue: Leo, Bram, Pip, Juno, Tilda, Dot and Rook' } },
      { title: 'The Bandits', body: 'Grim the leader, Vex, Duke Plum, Fizz, Ember, Moss and Bolt. Pointed heads, dark clothes and torn capes, so the teams differ by shape as well as colour.', image: { src: `${ART}/bandit-team.webp`, alt: 'The seven Bandits in red: Grim, Vex, Duke Plum, Fizz, Ember, Moss and Bolt' } },
    ],
  },
  {
    kind: 'cards',
    id: 'pj-lands',
    title: 'Five lands, endless maps',
    kicker: 'Level design',
    lede: 'Every map is built from a seed, a land, a team size and a mode. The same request always gives the same map, so phones in one match never have to send it to each other.',
    items: [
      { title: 'Green Kingdom', body: 'Hills, hay carts and a windmill. The story starts and ends here.', image: { src: `${ART}/map-green-kingdom.webp`, alt: 'Green Kingdom match map from above, start zone left and castle right' } },
      { title: 'Sun Desert', body: 'Palms, market stalls and broken pillars.', image: { src: `${ART}/map-sun-desert.webp`, alt: 'Sun Desert match map from above, with three routes to the castle' } },
      { title: 'Frost Pass', body: 'Snowy pines, sleds and an ice pond.', image: { src: `${ART}/map-frost-pass.webp`, alt: 'Frost Pass match map from above' } },
      { title: 'Haunted Moor', body: 'Lanterns and smiling ghosts. Spooky, never scary.', image: { src: `${ART}/map-haunted-moor.webp`, alt: 'Haunted Moor match map from above, with purple paths' } },
      { title: 'Dragon Peak', body: 'Crystals, lava rocks and dragon eggs.', image: { src: `${ART}/map-dragon-peak.webp`, alt: 'Dragon Peak match map from above, with a volcano' } },
      { title: 'A Journey map', body: 'The story mode turns the open field into a maze with dead ends, clues and short cuts.', image: { src: `${ART}/map-journey-maze.webp`, alt: 'A King’s Journey map: a maze of hedges and paths around a hidden castle' } },
    ],
  },
  {
    kind: 'cards',
    id: 'pj-powers',
    title: 'Six powers, used once',
    kicker: 'King’s Journey',
    lede: 'The story mode is a 12-mission round trip, then an endless road. You lead King Leo and his knights and switch between them. Each knight has one power, and using it means leaving the mission: save the knight, or save the day.',
    items: [
      { title: 'Bram braces', body: 'Holds every nearby Bandit back for a few seconds.' },
      { title: 'Pip plays King', body: 'Puts on a paper crown and leads the chase away.' },
      { title: 'Juno lights a fire', body: 'Shows which way the castle lies and clears the fog around her.' },
      { title: 'Tilda smashes', body: 'Breaks every trap and blocked path within reach.' },
      { title: 'Dot shields', body: 'Takes the next catch for the King.' },
      { title: 'Rook becomes a wall', body: 'Closes a path for the rest of the mission. Never the last one.' },
    ],
  },
  {
    kind: 'cards',
    id: 'pj-horses',
    title: 'Horses',
    kicker: 'Added in version 2',
    columns: 2,
    lede: 'Touch a free horse to ride for eight seconds at higher speed, with no dash and no slide. A Bandit’s touch throws you off instead of catching you.',
    items: [
      { title: 'Three looks, one rule set', body: 'Village, knight and royal horses run at the same speed. Your horse shows its look only while you ride it, and it never gives away who the King is.', image: { src: `${ART}/horses.webp`, alt: 'Bram on a village horse, Grim on a knight’s horse and Leo on a royal horse' } },
      { title: 'Moving obstacles', body: 'Version 2 also brought obstacles that move on the match clock, such as swinging logs and gates. Every phone sees them in the same place, and they can never close the last way through.', image: { src: `${ART}/journey-frost-pass.webp`, alt: 'A King’s Journey mission in Frost Pass' } },
    ],
  },
  {
    kind: 'changes',
    id: 'pj-changes',
    title: 'From thesis to 3D',
    kicker: 'Design decisions',
    labels: ['Thesis, 2024', '3D version'],
    items: [
      { topic: 'The castle', from: 'Open from the start.', to: 'The gate stays shut for the first 100 to 140 seconds. Without it, matches between bots were over in 32 to 67 seconds.' },
      { topic: 'The first touch', from: 'Puts a knight out.', to: 'Breaks a home shield and carries you back to the start zone, which gives people a reason to go out early.' },
      { topic: 'The merged King', from: 'Switches between attack and shield.', to: 'He still does, but each safe zone he makes now costs one knight. Without that price he could not be stopped.' },
      { topic: 'Characters', from: 'Different abilities in every mode.', to: 'The same for everyone in team matches. Powers only exist in the story.' },
      { topic: 'Traps', from: 'Two versions, one of them deadly.', to: 'A trap holds you for two seconds and never puts you out.' },
      { topic: 'Field size', from: '210 to 1,090 units long.', to: '60, 84 and 108 metres for 3v3, 5v5 and 7v7, so a match fits into five minutes.' },
    ],
  },
  {
    kind: 'gdd',
    id: 'pj-gdd',
    title: 'Game design document',
    kicker: 'King Summon 3D, adapted for reading',
    lede: 'The main rules and systems of the 3D version, shortened. Balance figures come from matches between bots, not from people.',
    sections: [
      {
        title: 'Pitch and goals',
        body: 'A friendly game of tag with a secret. One team hides a King in plain sight and tries to bring him home. The other has to work out who he is and catch him in time.',
        bullets: ['Short matches that work on a phone held sideways', 'Bluffing matters as much as running', 'Nobody is hurt: caught players sit up, dizzy but fine', 'Looks never change speed, stamina or luck'],
      },
      {
        title: 'Modes',
        table: {
          head: ['Mode', 'How it is won'],
          rows: [
            ['Classic', 'The King reaches the castle, or the Bandits catch him or run out the clock'],
            ['King Swap', 'As Classic, but the secret crown moves to another Runner every 30 seconds'],
            ['Last King Standing', 'No teams. Everyone has a crown, the arena shrinks, the last one left wins'],
            ['King’s Journey', 'Twelve story missions for one player, then an endless road of new maps'],
            ['Practice', 'A guided match of about a minute, seven small lessons, nobody can lose'],
          ],
        },
      },
      {
        title: 'Moving, stamina and skills',
        body: 'Running is free. Skills spend a bar of ten stamina blocks, which refills faster the emptier it is, so nobody is helpless for long.',
        table: {
          head: ['Skill', 'Cost', 'Wait', 'Best for'],
          rows: [
            ['Dash', '2 blocks', '2 s', 'A side-step out of a touch'],
            ['Slide', '3 blocks', '5 s', 'Escaping forward, or a last lunge'],
          ],
        },
      },
      {
        title: 'Pick-ups and Bandit items',
        table: {
          head: ['Item', 'Who', 'Effect'],
          rows: [
            ['Speed', 'Runners', '1.5 times speed for 5 s'],
            ['Shield', 'Runners', 'Takes one touch'],
            ['Endless stamina', 'Runners', 'Skills are free for 5 s'],
            ['Wall', 'Bandits', 'Blocks a path for 6 s, never the last one'],
            ['Drop', 'Bandits', 'A heavy crate for 10 s'],
            ['Trap', 'Bandits', 'Holds a Runner for 2 s'],
          ],
        },
      },
      {
        title: 'Merging and safe zones',
        bullets: [
          'A knight who reaches the open castle disappears in gold light and joins the King',
          'Defend: a Bandit’s touch creates a safe zone and uses up one knight',
          'Attack: the King’s touch knocks a Bandit out',
          'In a safe zone he can release his knights again, one per tap',
          'With no knight left inside he is an ordinary King and can be caught',
        ],
      },
      {
        title: 'Finding the way in King’s Journey',
        body: 'The castle is hidden in fog. Signposts, footprints, flags and watchtowers lead towards it, and a clue never lies, apart from one broken sign in mission two.',
        bullets: [
          'Knights follow in formation, or hold still when told',
          'Three stars: reach the castle, save enough knights, arrive in time',
          'Every map keeps two routes open that need no power at all',
          'Three camera views: from above, from behind and through the hero’s eyes',
        ],
      },
      {
        title: 'Fair bots',
        body: 'A bot knows only what a person in its place would know. Bandit bots keep a suspicion score for every Runner. It rises when others shield him and falls when he takes risks.',
        bullets: [
          'King bots follow one of four plans: go last, bluff in the first group, hide in the middle, or do that with an escort',
          'With equal bots, the King team wins 47 to 54 percent of Classic matches in every size and level',
          'In 5v5, telling the bots the wrong name lifts the King team from 48.5 to 70.5 percent, so the secret really matters',
        ],
      },
      {
        title: 'Interface and access',
        bullets: [
          'Teams are told apart by shape as well as colour: smooth rings for Runners, spiky rings for Bandits',
          'Colour pairs that many colour-blind players mix up are blocked in the menu',
          'The joystick starts where the thumb lands and can move to the other side',
          'A red glow warns of a near Bandit for players without sound, and camera shake can be turned off',
          'No chat: picture emotes only, and Bandits cannot see the other team’s',
        ],
      },
      {
        title: 'Technical design',
        bullets: [
          'Rules, bots and map maker are plain C# without Unity code, stepped 30 times a second and tested on their own',
          'Friends play on the same Wi-Fi: one phone hosts and decides, the others correct themselves softly',
          'A Bandit’s phone is never sent the King’s name. Tests check that what it receives is the same whoever is King',
          '54,000 generated maps passed every rule, such as two open routes at least three metres wide',
          'Version 2 has 271 automatic tests, including bots that play all twelve missions',
          'All fourteen characters share one skeleton of 36 bones, and one mask colours any of them for either team',
        ],
      },
      {
        title: 'Sound',
        body: 'A cheerful dance in the menus, lute and flute in a match, and a faster piece for the last minute. Music and effects are made in code, and each land has its own quiet background.',
      },
    ],
  },
  {
    kind: 'next',
    id: 'pj-next',
    title: 'Where the 3D version stands',
    kicker: 'Next steps',
    items: [
      { title: 'Full game, version 2', state: 'built', body: 'All modes, twelve missions, horses and moving obstacles run in the Android and Windows test builds.' },
      { title: 'Tests with people', state: 'planned', body: 'All balance so far comes from bots. Friends on one Wi-Fi come first, then tuning.' },
      { title: 'Phones', state: 'testing', body: 'Speed, heat and Wi-Fi play between two real phones still have to be measured.' },
      { title: 'Easier to read', state: 'planned', body: 'A larger text setting before any release.' },
      { title: 'Play over the internet', state: 'planned', body: 'Only once playing in the same room is fun.' },
    ],
  },
];
