/** @format */

import type { ProjectItem } from '../projectsData';

const ART = '/builds/houdong-kangjei';

/**
 * Houdong Kangjei. Facts from the game's own SUMMARY, design document
 * (draft 4, 27 Dec 2026), demo notes and tuning file. The rules described are
 * the ones in the web demo; ideas not built yet are marked as plans. The
 * screenshots are taken from the web demo itself. Left out on purpose: the
 * Pung Drummer cat (the dress must be checked by someone who knows the
 * tradition first), revenue plans and store notes.
 */
export const HOUDONG_KANGJEI: ProjectItem = {
  id: '18',
  discipline: 'game',
  slug: 'houdong-kangjei',
  title: 'Houdong Kangjei',
  shortTitle: 'Houdong Kangjei',
  category: '3D ARCADE SPORT · WEB DEMO',
  filterCategory: 'games',
  meta: { role: 'Game design and direction (AI-assisted build)', year: '2026', platform: 'Web browser · Unity' },
  statusBadge: 'PROTOTYPE · PLAYABLE WEB DEMO',
  statusType: 'playable',
  tags: ['GAME DESIGN', 'GAMEPLAY', 'UNITY', 'C#', '3D', 'WEB', 'AI BOTS', 'MANIPUR'],
  summary: 'Cats on robot vacuums play Manipur’s horse game with a giant ball of wool.',
  metaDescription:
    'Houdong Kangjei: cats ride robot vacuums and play Manipur’s Sagol Kangjei with a ball of wool. Playable web demo and design document by Reagan Sagolsem.',
  description:
    'A funny, fast sports game in Unity. Cats ride robot vacuums and play a version of Sagol Kangjei, the Manipuri horse game that polo grew from, with a big ball of wool and a stick tied to the paw. The prototype plays in the browser.',
  longDescription:
    'Houdong means “the cat” in Meiteilon, and kangjei is the stick. The game turns Sagol Kangjei, the Manipuri horse game that polo grew from, into a sport for cats: they ride robot vacuums, tap a big ball of wool along with a stick tied to the paw, and score by getting it over the rivals’ end line. When the boost is full, the cat jumps off, stands up and runs with the ball on two legs.',
  // Real media only: renders of the game's own models and captures of the demo.
  realMediaOnly: true,
  logo: `${ART}/icon.webp`,
  thumbnail: `${ART}/key-art-16x9.webp`,
  aspectRatio: '16/9',
  previewImages: [
    `${ART}/match-midfield.webp`,
    `${ART}/match-shooting-area.webp`,
    `${ART}/match-tackle.webp`,
    `${ART}/match-bump.webp`,
    `${ART}/match-throw-up.webp`,
    `${ART}/match-floppy.webp`,
    `${ART}/menu-home.webp`,
    `${ART}/choose-cat.webp`,
    `${ART}/choose-vacuum.webp`,
    `${ART}/choose-room.webp`,
  ],
  previewAlts: [
    'Houdong Kangjei: orange and blue cats on robot vacuums chase a ball of wool in midfield',
    'Houdong Kangjei: the ball enters the blue shooting area in front of the rivals’ line',
    'Houdong Kangjei: a cat on foot is tackled beside its empty vacuum',
    'Houdong Kangjei: three cats bump into each other around the wool ball',
    'Houdong Kangjei: the ball is thrown up in the centre after a goal',
    'Houdong Kangjei: a knocked-over cat sees stars while its vacuum drives off alone',
    'Houdong Kangjei: the home screen, with the Boss sitting on a robot vacuum',
    'Houdong Kangjei: choosing one of five cats before a match',
    'Houdong Kangjei: choosing one of five vacuums before a match',
    'Houdong Kangjei: choosing the open, pillar or toy room',
  ],
  links: [],
  demo: {
    src: '/play/houdong-kangjei/index.html',
    size: '19 MB',
    poster: `${ART}/match-shooting-area.webp`,
    posterAlt: 'A match in the Houdong Kangjei web demo',
    body: 'A full match against the computer: two cats a side, first to three goals. Pick your cat, coat, vacuum, ball and room, and how sharp the rivals are. No sign-in, no ads, and nothing is sent anywhere: your choices stay in your browser.',
    keys: [
      { key: 'W A S D', does: 'Drive. Let go to stop' },
      { key: 'Space', does: 'Tap to pop the ball ahead, hold to pass' },
      { key: 'K', does: 'Hold, aim and let go to shoot, inside the coloured area' },
      { key: 'Shift', does: 'Boost, when it is full' },
      { key: 'E', does: 'Meow' },
      { key: 'Esc', does: 'Pause' },
    ],
    phoneNote: 'On a phone, hold it sideways: the left thumb drives and the buttons are on the right.',
  },
  trailer: {
    src: '/media/videos/games/houdong-kangjei-trailer-v1.mp4',
    poster: `${ART}/trailer-poster.webp`,
    aspect: '9/16',
    length: '20 s',
    duration: 'PT20S',
    uploadDate: '2026-12-28',
    note: 'An early cut, rendered from the game’s own models, with sound',
  },
  metrics: { label: 'STATUS', value: 'PLAYABLE PROTOTYPE · NOT RELEASED' },
  controls: {
    input: 'Keyboard and mouse, or touch',
    notes: [
      { label: 'Goal', value: 'Get the wool over the rivals’ end line. The whole line counts and there is no goalkeeper' },
      { label: 'Pop', value: 'A small stick tap that rolls the ball ahead of you, like dribbling' },
      { label: 'Pass', value: 'Hold the pop. A white ring shows who will get it' },
      { label: 'Shoot', value: 'A hard, aimed swing that works only in the coloured area near the line' },
      { label: 'Boost', value: 'Leap off the vacuum, grab the ball and run at 1.5 times the speed' },
      { label: 'Match', value: 'Two cats a side, first to 3 goals' },
    ],
  },
  whatWeDid: [
    'Turned Sagol Kangjei into a game about cats: no goalposts, a throw-up after every goal, and the whole end line as the goal.',
    'Set the core rules: one fixed speed for every vacuum, taps to dribble, an aimed swing near the line, and a boost that puts the cat on two legs.',
    'Wrote a design document that marks what is decided, what is only suggested and what still has to be tested.',
    'Took the prototype to a complete web demo: menus, choices, three rooms, three rival levels, pause, results and match history.',
    'Put every tuning number in one text file, so speeds, bumps and boosts can change without touching the code.',
  ],
  technologies: ['Unity 6', 'C#', 'Blender', 'WebGL'],
  highlights: [
    'Everyone rides at the same speed, so position and timing win the ball, not a faster vacuum',
    'The boost is the only way to go faster, and it leaves the cat on foot, where one bump drops the ball',
    'Two ways to score: hit the wool over the line, or run it over in boost',
    'A sideways pop makes the wool bend, so a pass can curve round a rival',
    'Hard bumps make cats go floppy, with a short safe time after so nobody is bullied',
  ],
  game: {
    cta: { kind: 'play', href: '#pj-demo', label: 'Play the demo', note: 'Runs in your browser. The game (19 MB) loads only when you press Play.' },
    platforms: ['Web browser'],
    tools: [
      { name: 'Unity 6 · C#', techniques: ['Match rules and computer players', 'Touch and keyboard controls', 'Web build'] },
      { name: 'Blender', techniques: ['Cats, vacuums and room models', 'Skeleton and four moves', 'Key art and trailer'] },
    ],
    credits: [
      { label: 'Engine', value: 'Unity 6 (6000.6)' },
      { label: 'Built with', value: 'Claude, an AI assistant, wrote code, models, sounds and tests with Reagan making the design decisions' },
      { label: 'Models and art', value: 'Made for this game in Blender. Nothing bought or downloaded' },
      { label: 'Fonts', value: 'Cherry Bomb One and Quicksand (SIL Open Font License)' },
      { label: 'Sound', value: 'Made in code. Apart from the meows, the effects are stand-ins for now' },
      { label: 'Inspired by', value: 'Sagol Kangjei, the horse game of Manipur' },
    ],
  },
  deepDive: [
    {
      kind: 'steps',
      id: 'pj-loop',
      title: 'One goal, step by step',
      kicker: 'Core loop',
      lede: 'A match is a chain of small choices made on the move. This is how one goal usually comes together.',
      items: [
        { title: 'Chase', body: 'The wool drops in the centre. Steer in early: every vacuum has the same speed.' },
        { title: 'Pop or pass', body: 'Roll the ball ahead with small taps, or hold to send it to a free teammate.' },
        { title: 'Fill the boost', body: 'Good hits, passes that arrive, shots and bumps fill it. So does letting a goal in, a little.' },
        { title: 'Finish', body: 'Swing in the coloured area, or leap off, grab the wool and run it over the line.' },
        { title: 'Throw-up', body: 'The scorer shows off, the ball goes up again. First to three wins.' },
      ],
    },
    {
      kind: 'cards',
      id: 'pj-cats',
      title: 'Five cats, two faces each',
      kicker: 'Characters',
      lede: 'Each cat has a face for riding and a serious one for the boost. They play the same: the choice is only about looks, so nobody loses because of a favourite.',
      ratio: '2/1',
      items: [
        { title: 'Normal', body: 'Big eyes on the vacuum, all business on foot.', image: { src: `${ART}/cats/normal.webp`, alt: 'The normal cat riding, and with its serious boost face' } },
        { title: 'The Boss', body: 'Blue beret, huge jaw, half-closed eyes.', image: { src: `${ART}/cats/the-boss.webp`, alt: 'The Boss riding in a blue beret, and with a huge jaw in boost' } },
        { title: 'Grandpa', body: 'Beard and round glasses. In boost the beard goes and he looks young.', image: { src: `${ART}/cats/grandpa.webp`, alt: 'Grandpa with a white beard, and without it in boost' } },
        { title: 'Smooth One', body: 'Swept-back hair, one raised eyebrow, a wink.', image: { src: `${ART}/cats/smooth-one.webp`, alt: 'Smooth One riding, and winking in boost' } },
        { title: 'Opera Star', body: 'Moustache and bow tie. Sings while running.', image: { src: `${ART}/cats/opera-star.webp`, alt: 'Opera Star with a bow tie, and singing in boost' } },
        { title: 'Your own mix', body: 'Five coats (plain, striped, patched, spotted, white socks) in ten colours, on five vacuums: Classic, Mini, Old Tank, Shark and Pony.', image: { src: `${ART}/choose-vacuum.webp`, alt: 'The Choose screen with the five vacuums' } },
      ],
    },
    {
      kind: 'cards',
      id: 'pj-rooms',
      title: 'Three rooms, three rivals',
      kicker: 'Levels',
      items: [
        { title: 'Open room', tag: 'Room', body: 'Nothing in the way. The furniture stands outside the pitch.' },
        { title: 'Pillar room', tag: 'Room', body: 'Four pillars to weave round.' },
        { title: 'Toy room', tag: 'Room', body: 'Cat trees, scratching posts and cushions on the pitch.' },
        { title: 'Easy', tag: 'Rivals', body: 'Slow to decide, with wild shots.' },
        { title: 'Normal', tag: 'Rivals', body: 'A fair match.' },
        { title: 'Hard', tag: 'Rivals', body: 'Sharp passes and shots. They decide better, but they are never faster than you.' },
      ],
    },
    {
      kind: 'changes',
      id: 'pj-changes',
      title: 'What changed in the build',
      kicker: 'Design decisions',
      lede: 'The first design document is a plan. These are the places where the playable version went another way.',
      labels: ['On paper', 'In the demo'],
      items: [
        { topic: 'Stopping', from: 'Vacuums never stop. You only choose where to turn.', to: 'A vacuum drives while you hold a direction and slides to a stop when you let go. The speed is still the same for everyone.' },
        { topic: 'Team size', from: 'Three cats a side.', to: 'Two a side. The number is one line in the tuning file, from 1 to 3.' },
        { topic: 'The ball', from: 'About a quarter of the cat’s height.', to: 'More than half the cat’s height, so it reads clearly from the high camera.' },
        { topic: 'Vacuums', from: 'Three that turn and bump differently.', to: 'Five that differ in looks only. The code still keeps separate numbers for three of them.' },
        { topic: 'The riders', from: 'Human riders who get thrown off at boost.', to: 'Only cats. The cat is the player from start to finish.' },
        { topic: 'Goalkeeper', from: 'A keeper on a vacuum guarding a short goal.', to: 'No keeper, and the whole line scores, closer to Sagol Kangjei. A computer teammate falls back to defend.' },
      ],
    },
    {
      kind: 'gdd',
      id: 'pj-gdd',
      title: 'Game design document',
      kicker: 'Adapted for reading',
      lede: 'The design behind the prototype, shortened. Rules here are the ones in the web demo unless a line says it is a plan.',
      sections: [
        {
          title: 'The idea',
          body: 'Most ball games let you rely on being faster. Here everyone rides at one speed, so the game is about angles, timing and nerve. The joke and the strategy come from the same place: a cat on a machine it cannot hurry.',
          bullets: [
            'Fun first: floppy and silly to look at, with real choices underneath',
            'The boost is the big moment. The cat stops being a rider and becomes a runner',
            'It comes from a real Manipuri game, and the joke is on the cats, never on the sport',
            'No gambling, in any form',
          ],
        },
        {
          title: 'Where it comes from: Sagol Kangjei',
          body: 'Sagol means horse and kangjei is the stick. Sources agree on the parts the game borrows and differ on many details, such as the size of the ground and the ball, so the game takes only what is clear.',
          bullets: [
            'No goalposts: the ball has to cross the end line',
            'The ball is thrown up to start, and again after each goal',
            'Teams play to an agreed number of goals',
            'Before the game calls anything authentic, a Manipuri player should check the words and customs',
          ],
        },
        {
          title: 'Match rules',
          table: {
            head: ['Rule', 'In the demo'],
            rows: [
              ['Teams', '2 cats a side, with computer teammates and rivals'],
              ['Winning', 'First to 3 goals'],
              ['Goal', 'The whole end line. No goalkeeper'],
              ['Scoring', 'Hit the ball over, or run it over in boost. 1 goal each'],
              ['Walls', 'The ball and the vacuums bounce off, so there is no “out”'],
              ['Restart', 'A throw-up in the centre after every goal'],
              ['Stuck ball', 'After 4 seconds in one spot it gets a kick towards the middle'],
            ],
          },
        },
        {
          title: 'Ball control',
          body: 'The wool is light: it leaves the stick fast, slows quickly and bends when it is hit sideways.',
          bullets: [
            'Pop: a short tap for running with the ball',
            'Pass: hold and let go. It goes to the marked teammate and bends slightly round the nearest rival',
            'Shoot: only in the area in front of the line. If you aim for too long, the cat swings by itself',
            'Normal hits can score from anywhere, so a loose ball in your half is always a danger',
          ],
        },
        {
          title: 'Boost',
          table: {
            head: ['Part', 'How it works'],
            rows: [
              ['Length', '3 seconds, or until a shot or a knock-down'],
              ['Speed', '1.5 times the vacuums’ speed'],
              ['Grab', 'If the ball is close, the cat leaps onto it and carries it at its chest'],
              ['Drop and hit', 'Let go of the ball and swing at it. A carrier can also pass'],
              ['Risk', 'One bump from a rival knocks the cat over and the ball loose'],
              ['The empty vacuum', 'Drives on by itself, then comes back so the cat can leap on'],
            ],
          },
        },
        {
          title: 'Computer players',
          body: 'Teammates and rivals follow the same rules and speeds as the player. A better one decides better and aims better; it never cheats and is never faster. One goes for the ball while another falls back towards its own line.',
        },
        {
          title: 'Look and sound',
          bullets: [
            'A warm evening living room seen from a high, TV-style camera',
            'Low-poly, cartoony cats with big heads and eyes, sitting on the vacuum the way real cats sit',
            'Teams differ in colour and in shape: round rings under your cats, spiky rings under the rivals',
            'Your cat has a yellow ring and an arrow, and the ball keeps a white ring so it is never lost',
            'Each cat has its own meows. A meow button exists purely for fun',
            'The logo is the game: the D is a cat’s head, the J is the stick and the G is the wool ball',
          ],
        },
        {
          title: 'How it is built',
          bullets: [
            'All rules and computer players are plain C# with no Unity code in them, so whole matches run without graphics and can be simulated in batches',
            'One text file holds every tuning number. Change it, press one key, and the match restarts with the new values',
            'Every cat shares one skeleton of 49 bones and the same clips, so a new cat needs no new animation',
            'On a slow device the picture gets lighter by itself: first softer and without glow, then without shadows',
            'The web version remembers choices and the last ten matches in the browser only',
          ],
        },
        {
          title: 'Ideas not built yet',
          body: 'Plans from the document. None of these is in the demo.',
          bullets: [
            'A kitchen with a tomato for a ball, a Manipuri courtyard with a bamboo-root ball on its own ground, and a garden',
            'Cat personalities with a strength and a funny weakness, such as a lazy cat that falls asleep',
            'Two players on one PC, a cup, and replays to share',
          ],
        },
      ],
    },
    {
      kind: 'next',
      id: 'pj-next',
      title: 'Where it stands',
      kicker: 'Next steps',
      items: [
        { title: 'Web demo', state: 'built', body: 'Complete match, menus, five cats and three rooms. Played on a PC in the browser.' },
        { title: 'Tests with players', state: 'planned', body: 'Watch people who have not seen it: is steering fun with no ball, do they laugh, can they name a plan they tried?' },
        { title: 'Rules still open', state: 'planned', body: 'Whether a run-in goal and a stick goal should be worth the same, and how long the boost should last.' },
        { title: 'Final sound', state: 'planned', body: 'Replace the stand-in effects.' },
        { title: 'Phone version', state: 'planned', body: 'Touch controls exist and an Android test build has been made. It is not released.' },
      ],
    },
  ],
};
