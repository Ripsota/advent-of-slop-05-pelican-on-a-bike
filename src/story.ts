import type { EncounterDef, Landmark, PortraitId, StreetZoneId } from './types';

export const WORLD_LENGTH = 5500;

export const STREET_ZONES: {
  id: StreetZoneId;
  name: string;
  subtitle: string;
  startX: number;
  endX: number;
}[] = [
  {
    id: 'nowy-swiat',
    name: 'ul. Nowy Świat',
    subtitle: 'Golden arches & warm bakeries',
    startX: 0,
    endX: 1920,
  },
  {
    id: 'krakowskie',
    name: 'ul. Krakowskie Przedmieście',
    subtitle: 'Palaces, carols & glowing crowns',
    startX: 1920,
    endX: 4520,
  },
  {
    id: 'plac-zamkowy',
    name: 'Plac Zamkowy',
    subtitle: 'Royal Castle & the Great Tree',
    startX: 4520,
    endX: WORLD_LENGTH,
  },
];

export const LANDMARKS: Landmark[] = [
  {
    id: 'palm',
    name: "De Gaulle's Palm Tree",
    polishName: 'Palma na Rondzie de Gaulle’a',
    x: 190,
    zone: 'nowy-swiat',
    kind: 'palm',
  },
  {
    id: 'blikle',
    name: 'A. Blikle Patisserie',
    polishName: 'Cukiernia A. Blikle',
    x: 660,
    zone: 'nowy-swiat',
    kind: 'blikle',
  },
  {
    id: 'kamienice',
    name: 'Nowy Świat Townhouses',
    polishName: 'Kamienice Nowego Światu',
    x: 1140,
    zone: 'nowy-swiat',
    kind: 'kamienice',
  },
  {
    id: 'copernicus',
    name: 'Copernicus & Staszic Palace',
    polishName: 'Pomnik Kopernika & Pałac Staszica',
    x: 1620,
    zone: 'nowy-swiat',
    kind: 'copernicus',
  },
  {
    id: 'holy-cross',
    name: 'Holy Cross Church',
    polishName: 'Kościół Świętego Krzyża',
    x: 2120,
    zone: 'krakowskie',
    kind: 'holy-cross',
  },
  {
    id: 'university',
    name: 'University of Warsaw Gate',
    polishName: 'Brama Uniwersytetu Warszawskiego',
    x: 2600,
    zone: 'krakowskie',
    kind: 'university',
  },
  {
    id: 'bristol',
    name: 'Hotel Bristol & Mickiewicz',
    polishName: 'Hotel Bristol & Pomnik Mickiewicza',
    x: 3150,
    zone: 'krakowskie',
    kind: 'bristol',
  },
  {
    id: 'presidential',
    name: 'Presidential Palace',
    polishName: 'Pałac Prezydencki',
    x: 3720,
    zone: 'krakowskie',
    kind: 'presidential',
  },
  {
    id: 'st-anne',
    name: "St. Anne's Church",
    polishName: 'Kościół św. Anny',
    x: 4280,
    zone: 'krakowskie',
    kind: 'st-anne',
  },
  {
    id: 'column',
    name: "Sigismund's Column",
    polishName: 'Kolumna Zygmunta III Wazy',
    x: 4680,
    zone: 'plac-zamkowy',
    kind: 'column',
  },
  {
    id: 'castle',
    name: 'The Royal Castle',
    polishName: 'Zamek Królewski',
    x: 4970,
    zone: 'plac-zamkowy',
    kind: 'castle',
  },
  {
    id: 'tree',
    name: 'Great Christmas Tree',
    polishName: 'Choinka na Placu Zamkowym',
    x: 5240,
    zone: 'plac-zamkowy',
    kind: 'tree',
  },
];

export const ENCOUNTERS: EncounterDef[] = [
  {
    id: 'blikle-zosia',
    order: 1,
    x: 680,
    zone: 'nowy-swiat',
    locationLabel: 'A. Blikle · ul. Nowy Świat',
    npcName: 'Pani Zosia',
    npcRole: 'Head Pastry Baker',
    portrait: 'zosia',
    greeting:
      '“Dzień dobry, little pelican! What a dashing red scarf! Are you riding all the way up to Plac Zamkowy today?”',
    questionPrompt:
      'Before I pack you a warm snack for the road, tell me — what famous treat has A. Blikle been baking on Nowy Świat since 1869?',
    choices: [
      {
        id: 'paczki',
        label: 'Rose-jam pączki dusted with sugar & orange peel',
        correct: true,
        feedback: '“Spot on! Nothing warms cold wings faster than fresh rose-jam pączki!”',
      },
      {
        id: 'sushi',
        label: 'Iced cucumber sushi rolls',
        correct: false,
        feedback: '“Haha, a pelican thinking of fish already! Here at Blikle we’re famous for sweet pastries — try the rose-jam one!”',
      },
      {
        id: 'pretzel',
        label: 'Giant salted pretzels from Bavaria',
        correct: false,
        feedback: '“Close in spirit, dear! Look through our bakery window — golden, round, and filled with rose jam!”',
      },
    ],
    taskPrompt: 'Pack 3 cosy treats into your travel box to share along the Royal Route:',
    taskKind: 'pastry-box',
    rewardItem: {
      id: 'paczki',
      name: 'Warm Pączki Box',
      emoji: '🍩',
      description: 'Smells of wild rose jam and cinnamon sugar.',
    },
    completionText:
      '“Splendid! Looking for a Christmas carp for Wigilia? Ask Pan Marek by the Copernicus statue — he knows everyone in Śródmieście!”',
  },
  {
    id: 'copernicus-marek',
    order: 2,
    x: 1620,
    zone: 'nowy-swiat',
    locationLabel: 'Copernicus Monument · Pałac Staszica',
    npcName: 'Pan Marek',
    npcRole: 'Winter Bookstall Keeper',
    portrait: 'marek',
    greeting:
      '“Ahoy, cyclist! Mind the snowy cobblestones! You’ve ridden right up to the border of Nowy Świat and Krakowskie Przedmieście.”',
    questionPrompt:
      'A curious tourist just asked about this bronze statue holding the brass celestial sphere. Who is he?',
    choices: [
      {
        id: 'copernicus',
        label: 'Nicolaus Copernicus, the great Polish astronomer',
        correct: true,
        feedback: '“Yes! Mikołaj Kopernik — gazing toward the winter stars above Pałac Staszica.”',
      },
      {
        id: 'chopin',
        label: 'Fryderyk Chopin composing a mazurka',
        correct: false,
        feedback: '“Chopin’s heart rests just up the street in Holy Cross Church, but this fellow holds the planets and stars!”',
      },
      {
        id: 'mermaid',
        label: 'The Warsaw Mermaid’s cousin',
        correct: false,
        feedback: '“She guards the Vistula! This bronze scholar proved the Earth orbits the Sun.”',
      },
    ],
    taskPrompt:
      'Help Pan Marek pick the perfect cosy Christmas read for a shivering passerby (Tiny Bookshop style!):',
    taskKind: 'book-match',
    rewardItem: {
      id: 'book',
      name: 'Winter Tales of the Vistula',
      emoji: '📖',
      description: 'A pocket hardcover with a pressed pine needle bookmark.',
    },
    completionText:
      '“Marvelous taste! As for a Christmas carp — word is Pani Halina brought a very special golden carp up near the Presidential Palace. Say hello to the carolers at the University Gate on your way!”',
  },
  {
    id: 'university-carolers',
    order: 3,
    x: 2600,
    zone: 'krakowskie',
    locationLabel: 'University of Warsaw Gate · Krakowskie Przedmieście',
    npcName: 'Kasia & Tomek',
    npcRole: 'Carolling Students',
    portrait: 'carolers',
    greeting:
      '“Hej, Pelican! Your bicycle bell sounds so cheerful in the snow! Could you help us warm up our carol?”',
    questionPrompt:
      'Which beloved Polish Christmas carol begins with the words “Wśród nocnej ciszy”?',
    choices: [
      {
        id: 'silence',
        label: '“In the Silence of the Night” — a classic Polish kolęda',
        correct: true,
        feedback: '“Yes! Our favourite to sing beneath the glowing eagles of the University Gate!”',
      },
      {
        id: 'summer',
        label: '“Baltic Beach Days in July”',
        correct: false,
        feedback: '“Brrr, maybe in summer! This one is sung by candlelight on Christmas Eve.”',
      },
      {
        id: 'jingle',
        label: '“Tramway #24 to Praga”',
        correct: false,
        feedback: '“That would be a catchy Warsaw tune, though ‘Wśród nocnej ciszy’ translates to ‘In the silence of the night’!”',
      },
    ],
    taskPrompt:
      'Tap the 4 brass chimes in order from 1 to 4 to accompany their Christmas carol:',
    taskKind: 'bell-rhythm',
    rewardItem: {
      id: 'ribbon',
      name: 'Velvet Carol Ribbon',
      emoji: '🎀',
      description: 'Tied to your handlebars — chimes softly as you ride.',
    },
    completionText:
      '“Bravo! Thank you for the pączek crumb too! Keep pedaling past Hotel Bristol — Pani Halina’s winter cart is right past the stone lions!”',
  },
  {
    id: 'bristol-janusz',
    order: 4,
    x: 3150,
    zone: 'krakowskie',
    locationLabel: 'Hotel Bristol & Mickiewicz · Krakowskie Przedmieście',
    npcName: 'Pan Janusz',
    npcRole: 'Festive Illumination Keeper',
    portrait: 'janusz',
    greeting:
      '“Dobry wieczór, friend! Look at Hotel Bristol glowing like a gingerbread palace — except one festive light strand just blinked out!”',
    questionPrompt:
      'Every December, Warsaw’s Royal Route transforms into a glowing promenade. What spans across the street above your beak?',
    choices: [
      {
        id: 'arches',
        label: 'Canopies of golden fairy-light arches, crowns & snowflakes',
        correct: true,
        feedback: '“Exactly! Thousands of warm LEDs turning Krakowskie Przedmieście into a winter storybook.”',
      },
      {
        id: 'umbrellas',
        label: 'Floating neon surfboards',
        correct: false,
        feedback: '“Not quite in December! Look up — warm golden light arches and glowing crowns!”',
      },
      {
        id: 'balloons',
        label: 'Giant papier-mâché pierogi',
        correct: false,
        feedback: '“Delicious idea, though tonight it’s golden fairy-light arches and crowns!”',
      },
    ],
    taskPrompt: 'Click all 4 dimmed Christmas bulbs to relight the street canopy:',
    taskKind: 'light-strand',
    rewardItem: {
      id: 'lantern',
      name: 'Brass Pocket Lantern',
      emoji: '🏮',
      description: 'Casts a warm amber halo onto the snowy cobblestones.',
    },
    completionText:
      '“There she glows! Just ahead by the Presidential Palace, Pani Halina has the happiest carp in Warsaw waiting in her cart!”',
  },
  {
    id: 'palace-halina',
    order: 5,
    x: 3720,
    zone: 'krakowskie',
    locationLabel: 'Presidential Palace · Krakowskie Przedmieście',
    npcName: 'Pani Halina',
    npcRole: 'Keeper of the Winter Carp Cart',
    portrait: 'halina',
    greeting:
      '“Oh my — a pelican on a bicycle?! Hold on there, feathered sir! Why are you looking for a Christmas carp?”',
    questionPrompt:
      'Be honest with Pani Halina & Pan Karp peeking out of the crystal bowl:',
    choices: [
      {
        id: 'friend',
        label: '“I don’t want to eat him — I want a friend to celebrate Christmas with!”',
        correct: true,
        feedback:
          '“Wait… really?! Look at Pan Karp’s eyes lighting up! Nobody has ever invited him to the Christmas tree as a guest of honour!”',
      },
      {
        id: 'soup',
        label: '“Perhaps for a quick Tuesday snack?”',
        correct: false,
        feedback:
          'Pan Karp blows an indignant bubble! Pani Halina laughs gently: “Careful now — this polite carp is looking for company, not a frying pan!”',
      },
      {
        id: 'swim',
        label: '“To teach him how to ride a unicycle.”',
        correct: false,
        feedback:
          '“A unicycle in winter might be slippery! Tell him the truth — you’re looking for a Christmas friend!”',
      },
    ],
    taskPrompt:
      'Prepare a cosy, safe travel bowl in your front bike basket so Pan Karp can ride comfortably:',
    taskKind: 'carp-bowl',
    rewardItem: {
      id: 'carp',
      name: 'Pan Karp (Your New Friend!)',
      emoji: '🐟',
      description: 'Wearing a tiny red bow, happily riding in your front basket.',
    },
    completionText:
      'Pan Karp splashes happily into the cushioned basket bowl! “Blub-blub! Onward to Plac Zamkowy, my winged chauffeur — I hear Stefan has warm mulled wine under the giant Christmas tree!”',
    carpLine: '“Wheee! Watch out St. Anne’s Church, here come a pelican and a carp!”',
  },
  {
    id: 'plac-stefan',
    order: 6,
    x: 5230,
    zone: 'plac-zamkowy',
    locationLabel: 'The Great Christmas Tree · Plac Zamkowy',
    npcName: 'Stefan',
    npcRole: 'Mulled Wine (Grzaniec) Host',
    portrait: 'stefan',
    greeting:
      '“Welcome to Plac Zamkowy! Look at the Royal Castle and the giant tree twinkling — and is that a carp in a red bow riding shotgun?!”',
    questionPrompt:
      'Look around the snowy square! Which two historic Warsaw landmarks watch over this great Christmas tree?',
    choices: [
      {
        id: 'castle-column',
        label: "The Royal Castle (Zamek Królewski) & Sigismund's Column",
        correct: true,
        feedback: '“Yes! The heart of Warsaw’s Old Town — no cosier place in the world to celebrate!”',
      },
      {
        id: 'eiffel',
        label: 'The Eiffel Tower & Big Ben',
        correct: false,
        feedback: '“Wrong capitals, friend! Look right behind the tree — terracotta castle walls and King Sigismund on his column!”',
      },
      {
        id: 'lighthouse',
        label: 'The Hel Peninsula Lighthouse',
        correct: false,
        feedback: '“Too far north by the sea! Here in Warsaw we have Zamek Królewski and Kolumna Zygmunta!”',
      },
    ],
    taskPrompt:
      'Stir the 3 cosy spices into two steaming mugs of Grzaniec (spiced alcohol-free or classic winter mulled wine) for Pelican & Pan Karp:',
    taskKind: 'mulled-wine',
    rewardItem: {
      id: 'grzaniec',
      name: 'Two Mugs of Spiced Grzaniec',
      emoji: '🍷',
      description: 'Cinnamon, clove, orange & warm winter friendship under the tree.',
    },
    completionText:
      'Stefan slides a full mug toward Pelican and a tiny splash-proof mug onto Pan Karp’s basket coaster. Beneath the towering golden Christmas tree, Pelican and Pan Karp clink mugs, toast to Warsaw, and watch the snow fall!',
    carpLine: '“Na zdrowie & Wesołych Świąt, my best friend Pelican!”',
  },
];

export function renderPortraitSvg(id: PortraitId): string {
  switch (id) {
    case 'zosia':
      return `
        <svg viewBox="0 0 96 96" class="portrait-svg" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#f2dec3"/>
          <circle cx="48" cy="48" r="38" fill="#ebd0ad"/>
          <!-- Hat -->
          <path d="M22 38 C24 18, 72 18, 74 38 Z" fill="#b9383c" stroke="#2d231d" stroke-width="2.2"/>
          <rect x="20" y="34" width="56" height="8" rx="4" fill="#f8efe0" stroke="#2d231d" stroke-width="2"/>
          <!-- Hair & Face -->
          <circle cx="48" cy="52" r="20" fill="#fbdcc4" stroke="#2d231d" stroke-width="2.2"/>
          <path d="M28 50 C28 38, 68 38, 68 50" fill="#7d5338"/>
          <circle cx="41" cy="53" r="2.2" fill="#2d231d"/>
          <circle cx="55" cy="53" r="2.2" fill="#2d231d"/>
          <circle cx="36" cy="58" r="3.4" fill="#e88d82" opacity="0.6"/>
          <circle cx="60" cy="58" r="3.4" fill="#e88d82" opacity="0.6"/>
          <path d="M43 60 Q48 65 53 60" fill="none" stroke="#2d231d" stroke-width="2" stroke-linecap="round"/>
          <!-- Apron & scarf -->
          <path d="M24 88 C26 70, 70 70, 72 88 Z" fill="#255444" stroke="#2d231d" stroke-width="2.2"/>
          <rect x="35" y="72" width="26" height="16" rx="3" fill="#fff7ea" stroke="#2d231d" stroke-width="1.8"/>
          <circle cx="67" cy="77" r="6" fill="#d9944e" stroke="#2d231d" stroke-width="1.6"/>
        </svg>`;
    case 'marek':
      return `
        <svg viewBox="0 0 96 96" class="portrait-svg" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#dce4ea"/>
          <circle cx="48" cy="48" r="38" fill="#c7d5e0"/>
          <!-- Beanie -->
          <path d="M25 36 C28 16, 68 16, 71 36 Z" fill="#2c5f4c" stroke="#2d231d" stroke-width="2.2"/>
          <circle cx="48" cy="17" r="5" fill="#e8b84b" stroke="#2d231d" stroke-width="1.8"/>
          <!-- Face & glasses -->
          <circle cx="48" cy="52" r="20" fill="#f7d6be" stroke="#2d231d" stroke-width="2.2"/>
          <circle cx="41" cy="51" r="5.5" fill="none" stroke="#2d231d" stroke-width="1.8"/>
          <circle cx="55" cy="51" r="5.5" fill="none" stroke="#2d231d" stroke-width="1.8"/>
          <line x1="46.5" y1="51" x2="49.5" y2="51" stroke="#2d231d" stroke-width="1.8"/>
          <circle cx="41" cy="51" r="1.7" fill="#2d231d"/>
          <circle cx="55" cy="51" r="1.7" fill="#2d231d"/>
          <path d="M36 62 Q48 70 60 62" fill="#8b6b53" stroke="#2d231d" stroke-width="1.8"/>
          <!-- Coat & scarf -->
          <path d="M22 88 C26 70, 70 70, 74 88 Z" fill="#7c4f33" stroke="#2d231d" stroke-width="2.2"/>
          <path d="M32 69 Q48 78 64 69 L61 78 Q48 84 35 78 Z" fill="#c7433e" stroke="#2d231d" stroke-width="1.8"/>
        </svg>`;
    case 'carolers':
      return `
        <svg viewBox="0 0 96 96" class="portrait-svg" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#dfeadf"/>
          <!-- Left student -->
          <circle cx="34" cy="48" r="15" fill="#fad8c0" stroke="#2d231d" stroke-width="2"/>
          <path d="M19 42 C21 26, 47 26, 49 42 Z" fill="#b83a3a" stroke="#2d231d" stroke-width="2"/>
          <circle cx="29" cy="48" r="1.8" fill="#2d231d"/>
          <circle cx="38" cy="48" r="1.8" fill="#2d231d"/>
          <ellipse cx="34" cy="55" rx="3" ry="2.5" fill="#2d231d"/>
          <path d="M16 86 C18 66, 50 66, 52 86 Z" fill="#275b49" stroke="#2d231d" stroke-width="2"/>
          <!-- Right student -->
          <circle cx="63" cy="50" r="15" fill="#f3ccb0" stroke="#2d231d" stroke-width="2"/>
          <path d="M48 44 C50 28, 76 28, 78 44 Z" fill="#d99a3a" stroke="#2d231d" stroke-width="2"/>
          <circle cx="58" cy="50" r="1.8" fill="#2d231d"/>
          <circle cx="67" cy="50" r="1.8" fill="#2d231d"/>
          <ellipse cx="63" cy="57" rx="3" ry="2.5" fill="#2d231d"/>
          <path d="M44 86 C46 68, 80 68, 82 86 Z" fill="#8b3b3b" stroke="#2d231d" stroke-width="2"/>
          <!-- Music note -->
          <text x="45" y="25" font-size="16" fill="#2d231d">♪</text>
        </svg>`;
    case 'janusz':
      return `
        <svg viewBox="0 0 96 96" class="portrait-svg" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#f3e5c8"/>
          <circle cx="48" cy="48" r="38" fill="#e5d0ab"/>
          <!-- Cap -->
          <path d="M24 38 C28 22, 68 22, 72 38 Z" fill="#2c3a52" stroke="#2d231d" stroke-width="2.2"/>
          <path d="M22 38 H74" stroke="#e4b24b" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Face -->
          <circle cx="48" cy="53" r="19" fill="#f7d5bc" stroke="#2d231d" stroke-width="2.2"/>
          <circle cx="41" cy="52" r="2" fill="#2d231d"/>
          <circle cx="55" cy="52" r="2" fill="#2d231d"/>
          <!-- Rosy mustache -->
          <path d="M35 61 Q42 56 48 61 Q54 56 61 61 Q54 66 48 63 Q42 66 35 61 Z" fill="#f2efe9" stroke="#2d231d" stroke-width="1.6"/>
          <path d="M24 88 C26 70, 70 70, 72 88 Z" fill="#2c3a52" stroke="#2d231d" stroke-width="2.2"/>
          <circle cx="71" cy="68" r="7" fill="#ffd966" stroke="#2d231d" stroke-width="1.8"/>
        </svg>`;
    case 'halina':
      return `
        <svg viewBox="0 0 96 96" class="portrait-svg" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#d8e8ea"/>
          <circle cx="48" cy="48" r="38" fill="#c3dce0"/>
          <!-- Fur-trimmed winter hood -->
          <circle cx="48" cy="48" r="25" fill="#f5efe4" stroke="#2d231d" stroke-width="2.2"/>
          <circle cx="48" cy="50" r="18" fill="#fad9c2" stroke="#2d231d" stroke-width="2"/>
          <circle cx="42" cy="49" r="2" fill="#2d231d"/>
          <circle cx="54" cy="49" r="2" fill="#2d231d"/>
          <circle cx="37" cy="54" r="3" fill="#e78c82" opacity="0.65"/>
          <circle cx="59" cy="54" r="3" fill="#e78c82" opacity="0.65"/>
          <path d="M43 56 Q48 61 53 56" fill="none" stroke="#2d231d" stroke-width="2" stroke-linecap="round"/>
          <path d="M22 88 C25 70, 71 70, 74 88 Z" fill="#2b5d66" stroke="#2d231d" stroke-width="2.2"/>
          <!-- Tiny carp sticker -->
          <ellipse cx="73" cy="73" rx="9" ry="5.5" fill="#e2984b" stroke="#2d231d" stroke-width="1.6"/>
        </svg>`;
    case 'stefan':
      return `
        <svg viewBox="0 0 96 96" class="portrait-svg" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#f2d6cf"/>
          <circle cx="48" cy="48" r="38" fill="#e8c3b9"/>
          <path d="M24 38 C26 20, 70 20, 72 38 Z" fill="#593a2b" stroke="#2d231d" stroke-width="2.2"/>
          <rect x="22" y="34" width="52" height="7" rx="3.5" fill="#d99b38" stroke="#2d231d" stroke-width="1.8"/>
          <circle cx="48" cy="52" r="19" fill="#fad8be" stroke="#2d231d" stroke-width="2.2"/>
          <circle cx="41" cy="51" r="2.1" fill="#2d231d"/>
          <circle cx="55" cy="51" r="2.1" fill="#2d231d"/>
          <path d="M42 59 Q48 65 54 59" fill="none" stroke="#2d231d" stroke-width="2" stroke-linecap="round"/>
          <path d="M22 88 C25 70, 71 70, 74 88 Z" fill="#9a2f32" stroke="#2d231d" stroke-width="2.2"/>
          <rect x="64" y="69" width="14" height="14" rx="3" fill="#fff4e0" stroke="#2d231d" stroke-width="1.8"/>
        </svg>`;
    case 'carp':
      return `
        <svg viewBox="0 0 96 96" class="portrait-svg" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#d7edf2"/>
          <circle cx="48" cy="48" r="36" fill="#bde0eb" stroke="#2d231d" stroke-width="2"/>
          <path d="M22 48 C30 30, 62 30, 70 48 C62 66, 30 66, 22 48 Z" fill="#e59a4c" stroke="#2d231d" stroke-width="2.2"/>
          <path d="M68 48 L82 36 L80 60 Z" fill="#d47d34" stroke="#2d231d" stroke-width="2"/>
          <circle cx="35" cy="45" r="4" fill="#fff" stroke="#2d231d" stroke-width="1.6"/>
          <circle cx="34" cy="45" r="2" fill="#2d231d"/>
          <path d="M26 51 Q30 55 34 52" fill="none" stroke="#2d231d" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Red bow -->
          <polygon points="48,30 41,25 41,35" fill="#c83737" stroke="#2d231d" stroke-width="1.5"/>
          <polygon points="48,30 55,25 55,35" fill="#c83737" stroke="#2d231d" stroke-width="1.5"/>
          <circle cx="48" cy="30" r="2.5" fill="#e8b84b" stroke="#2d231d" stroke-width="1.3"/>
        </svg>`;
  }
}
