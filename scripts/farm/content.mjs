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
  { repo: 'CineVerse', building: 'buildings/merchant-house', text: 'BOOK SEATS, SNACKS AND TICKETS. EXPRESS MICROSERVICES, ONE DB EACH.' },
  { repo: 'document_app', title: 'Document App', building: 'buildings/library', text: 'READ, EDIT, SIGN AND SCAN OFFICE FILES AND PDFS. FULLY OFFLINE.' },
  { repo: 'XRecorder', building: 'buildings/laboratory', text: 'ANDROID SCREEN RECORDER AND VIDEO EDITOR WITH OFFLINE AI SUBTITLES.' },
  { repo: 'SafeGate', building: 'buildings/blacksmith', text: 'GUARD THE GATE: HELMET, VEST AND FACE CHECKS ON A RASPBERRY PI.' },
  { repo: 'farmfx', building: 'buildings/barn', text: '1400+ PIXEL ART ASSETS WRITTEN AS CODE. THIS PAGE IS BUILT WITH IT.' },
  { repo: 'Named-Entity-Recognition', title: 'NER', building: 'buildings/temple', text: 'TEACH A MODEL TO SPOT THE NAMES HIDDEN IN A TEXT.' },
];

// `icon` is a farmfx asset; `glyph` one of the pixel icons drawn in panels.mjs
export const BUTTONS = [
  { file: 'portfolio', label: 'PORTFOLIO', icon: 'items/special/treasure-map' },
  { file: 'email', label: 'EMAIL', glyph: 'mail' },
  { file: 'facebook', label: 'FACEBOOK', glyph: 'facebook' },
  { file: 'instagram', label: 'INSTAGRAM', glyph: 'instagram' },
];
