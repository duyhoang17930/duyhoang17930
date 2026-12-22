// Hand-written copy. Numbers come from GitHub; edit anything here and rerun build.mjs.
export const NAME = 'NGUYỄN DUY HOÀNG';

export const DIALOGUE = [
  "HI! I'M HOÀNG, A SOFTWARE ENGINEER FROM DA NANG, VIETNAM. WELCOME TO MY FARM.",
  'I STUDY INFORMATION TECHNOLOGY AT DA NANG UNIVERSITY OF SCIENCE AND TECHNOLOGY.',
  'I LIKE TO EXPLORE NEW TECH AND GROW IT INTO SOFTWARE, OR JUST A QUICK HACK.',
  "THIS SEASON I'M LEVELING UP IN WEB, MOBILE AND ARTIFICIAL INTELLIGENCE.",
  'ALWAYS HAPPY TO HELP, VOLUNTEER, OR JUST TALK. MY MAILBOX IS AT THE END OF THE ROAD.',
];

// [label, farmfx item, flavor text shown when the cursor lands on it]
export const INVENTORY = [
  ['PYTHON', 'items/consumables/luck-potion', 'PYTHON: A POTION THAT WORKS ON ALMOST ANYTHING.'],
  ['JS', 'items/special/gold-bar', 'JAVASCRIPT: SOLID GOLD, LOOSELY WEIGHED.'],
  ['TS', 'items/processed/titanium-ingot', 'TYPESCRIPT: THE SAME INGOT, NOW LABELED.'],
  ['JAVA', 'items/food/coffee', 'JAVA: ONE HOT CUP. RUNS ANYWHERE.'],
  ['C', 'items/raw/stone', 'C: THE FIRST TOOL. SHARP ON EVERY SIDE.'],
  ['C++', 'items/components/gear', 'C++: STONE, PLUS PLUS A LOT OF GEARS.'],
  ['DART', 'weapons/arrow', 'DART: FLIES STRAIGHT TO TWO PLATFORMS.'],
  ['FLUTTER', 'items/raw/feather', 'FLUTTER: LIGHT, QUICK, GOOD WITH WIDGETS.'],
  ['REACT', 'items/special/magic-orb', 'REACT: AN ORB THAT RE-RENDERS WHEN TOUCHED.'],
  ['NEXT', 'items/consumables/speed-potion', 'NEXT.JS: DRINK BEFORE SERVING PAGES.'],
  ['TAILWIND', 'items/processed/thread', 'TAILWIND: STYLE WOVEN ONE CLASS AT A TIME.'],
  ['SPRING', 'items/components/spring', 'SPRING: BOOTS FAST. COMES WITH BEANS.'],
  ['HTML', 'items/processed/brick', 'HTML: EVERY HOUSE STARTS WITH THESE.'],
  ['CSS', 'items/gems/sapphire', 'CSS: MAKES THE BRICKS SHINE. SOMETIMES CENTERED.'],
  ['GIT', 'items/special/ancient-scroll', 'GIT: REMEMBERS EVERY SEASON OF THE FARM.'],
  ['GITHUB', 'items/special/treasure-map', 'GITHUB: YOU ARE HERE.'],
  ['DOCKER', 'objects/crate', 'DOCKER: SHIPS THE WHOLE FARM IN A CRATE.'],
  ['???', 'items/special/mystery-box', '???: NEXT SKILL GROWING. SMELLS LIKE AI.'],
];

// Quest cards, two a row. `building` must be a farmfx asset.
export const QUESTS = [
  { repo: 'SafeGate', building: 'buildings/blacksmith', text: 'GUARD THE GATE: HELMET, VEST AND FACE CHECKS ON A RASPBERRY PI.' },
  { repo: 'farmfx', building: 'buildings/barn', text: '1400+ PIXEL ART ASSETS WRITTEN AS CODE. THIS PAGE IS BUILT WITH IT.' },
  { repo: 'Medicine-Dispenser', building: 'buildings/potion-shop', text: 'A SMART PILL BOX: REACT, NODE AND AN ESP32 OVER MQTT.' },
  { repo: 'Portfolio', building: 'buildings/farmhouse-deluxe', text: 'THE HOUSE ON THE HILL. REACT AND VITE, WITH A FULLSTACK WING.' },
  { repo: 'Named-Entity-Recognition', title: 'NER', building: 'buildings/library', text: 'TEACH A MODEL TO SPOT THE NAMES HIDDEN IN A TEXT.' },
  { repo: 'PBL2-football-field-management', title: 'Football fields', building: 'buildings/stable', text: 'RENT, BOOK AND BILL SPORTS COURTS. C++ AND SFML.' },
];

export const BUTTONS = [
  { file: 'portfolio', label: 'PORTFOLIO', icon: 'items/special/treasure-map' },
  { file: 'email', label: 'EMAIL', icon: 'items/processed/paper' },
  { file: 'facebook', label: 'FACEBOOK', icon: 'items/gems/sapphire' },
  { file: 'instagram', label: 'INSTAGRAM', icon: 'items/gems/amethyst' },
];
