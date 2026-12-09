import type { ThemeId } from './types';

export interface TileSpec {
  index: number;
  slug: string;
  label: string;
  /** Subtle warm-ivory face tint matching original Onet Connect readability */
  bg: string;
  /** Crisp saturated highlight accent */
  border: string;
  /** Saturated particle & celebration burst color */
  accent: string;
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  shortName: string;
  tagline: string;
  /** Whether sliced transparent studio PNG sprites exist in /public/assets/{id}/{slug}.png */
  hasPngAssets: boolean;
  /** CSS background for the desktop outer ambient stage */
  desktopBackdrop: string;
  /** CSS background for the portrait game shell */
  shellBg: string;
  /** Deep high-contrast board well matching original Onet Connect */
  boardBg: string;
  boardSlotBg: string;
  boardBorder: string;
  /** HUD bar & thumb dock surface */
  hudBg: string;
  hudBorder: string;
  /** Primary button accent */
  accentHex: string;
  accentDarkHex: string;
  /** Connector electric beam color */
  beamOuter: string;
  beamCore: string;
  /** Theme color meta tag */
  themeColor: string;
  /** Sample preview tile indices shown on the Theme Selector / Title screen */
  previewIndices: [number, number, number];
  tiles: TileSpec[];
}

export const USE_CUSTOM_PNG_ASSETS = true;

export function getTilePngUrl(theme: ThemeId, slug: string): string {
  return `/assets/${theme}/${slug}.png`;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  animals: {
    id: 'animals',
    name: 'Roztomilá zvířátka',
    shortName: 'Zvířátka',
    tagline: '24 barevných kamarádů',
    hasPngAssets: true,
    desktopBackdrop:
      'radial-gradient(circle at 25% 18%, #2e4294 0%, #162052 55%, #090e26 100%)',
    shellBg: 'linear-gradient(180deg, #1d2d6e 0%, #101942 100%)',
    boardBg: '#0b112b',
    boardSlotBg: 'rgba(34, 52, 112, 0.42)',
    boardBorder: 'rgba(110, 150, 255, 0.35)',
    hudBg: 'rgba(17, 27, 68, 0.96)',
    hudBorder: 'rgba(130, 168, 255, 0.24)',
    accentHex: '#FFBE0B',
    accentDarkHex: '#C26100',
    beamOuter: '#FFE347',
    beamCore: '#FFFFFF',
    themeColor: '#1d2d6e',
    previewIndices: [18, 0, 19],
    tiles: [
      { index: 0, slug: 'cat', label: 'Kočička', bg: '#FFFDF4', border: '#FF8A2B', accent: '#FF6200' },
      { index: 1, slug: 'dog', label: 'Pejsek', bg: '#FFFDF2', border: '#FFCC00', accent: '#E59800' },
      { index: 2, slug: 'panda', label: 'Panda', bg: '#F9FFF9', border: '#10E882', accent: '#00B85C' },
      { index: 3, slug: 'fox', label: 'Liška', bg: '#FFFBF2', border: '#FF6B1A', accent: '#E63E00' },
      { index: 4, slug: 'bunny', label: 'Králíček', bg: '#FFF9FC', border: '#FF4DB8', accent: '#E6008A' },
      { index: 5, slug: 'bear', label: 'Medvídek', bg: '#FFFDF2', border: '#D97706', accent: '#9A4600' },
      { index: 6, slug: 'frog', label: 'Žabka', bg: '#F7FFF5', border: '#22E53E', accent: '#00B31E' },
      { index: 7, slug: 'penguin', label: 'Tučňák', bg: '#F6FBFF', border: '#00B4FF', accent: '#0077E6' },
      { index: 8, slug: 'owl', label: 'Sova', bg: '#FCF8FF', border: '#9D4EDD', accent: '#7209B7' },
      { index: 9, slug: 'pig', label: 'Prasátko', bg: '#FFF8FA', border: '#FF477E', accent: '#E01E5A' },
      { index: 10, slug: 'chick', label: 'Kuřátko', bg: '#FFFEF2', border: '#FFD60A', accent: '#F4A200' },
      { index: 11, slug: 'koala', label: 'Koala', bg: '#F7FAFF', border: '#64748B', accent: '#334155' },
      { index: 12, slug: 'tiger', label: 'Tygřík', bg: '#FFFBF2', border: '#FF7B00', accent: '#D94E00' },
      { index: 13, slug: 'lion', label: 'Lvíček', bg: '#FFFDF0', border: '#F59E0B', accent: '#C25E00' },
      { index: 14, slug: 'monkey', label: 'Opička', bg: '#FFFDF2', border: '#C96A1B', accent: '#8F3F00' },
      { index: 15, slug: 'unicorn', label: 'Jednorožec', bg: '#FFF9FF', border: '#E838FF', accent: '#B517D9' },
      { index: 16, slug: 'whale', label: 'Velryba', bg: '#F5FEFF', border: '#00D4FF', accent: '#0091C2' },
      { index: 17, slug: 'hedgehog', label: 'Ježek', bg: '#FFFDF7', border: '#A16207', accent: '#713F12' },
      { index: 18, slug: 'parrot', label: 'Papoušek', bg: '#FFF9F9', border: '#FF2E4C', accent: '#D90429' },
      { index: 19, slug: 'dolphin', label: 'Delfín', bg: '#F4FAFF', border: '#2596FF', accent: '#0062CC' },
      { index: 20, slug: 'elephant', label: 'Sloník', bg: '#F5FBFF', border: '#38BDF8', accent: '#0284C7' },
      { index: 21, slug: 'giraffe', label: 'Žirafa', bg: '#FFFDF2', border: '#FFB703', accent: '#DC7F00' },
      { index: 22, slug: 'octopus', label: 'Chobotnice', bg: '#FFF8FD', border: '#FF2AA3', accent: '#C90076' },
      { index: 23, slug: 'bee', label: 'Včelka', bg: '#FFFEF2', border: '#FFCA00', accent: '#D98E00' },
    ],
  },
  minions: {
    id: 'minions',
    name: 'Mimoni',
    shortName: 'Mimoni',
    tagline: '24 žlutých rošťáků',
    hasPngAssets: true,
    desktopBackdrop:
      'radial-gradient(circle at 25% 15%, #2358eb 0%, #122773 55%, #071036 100%)',
    shellBg: 'linear-gradient(180deg, #1a47c7 0%, #0d1d59 100%)',
    boardBg: '#09143d',
    boardSlotBg: 'rgba(40, 88, 214, 0.34)',
    boardBorder: 'rgba(255, 226, 40, 0.45)',
    hudBg: 'rgba(13, 30, 92, 0.96)',
    hudBorder: 'rgba(255, 226, 40, 0.28)',
    accentHex: '#FFE324',
    accentDarkHex: '#C28A00',
    beamOuter: '#FFE838',
    beamCore: '#FFFFFF',
    themeColor: '#1a47c7',
    previewIndices: [1, 0, 3],
    tiles: [
      { index: 0, slug: 'one-eye', label: 'Jednoočko', bg: '#FFFDF4', border: '#2589FF', accent: '#005CE6' },
      { index: 1, slug: 'two-eye', label: 'S prasátkem', bg: '#FFFEF2', border: '#FFCA00', accent: '#D99400' },
      { index: 2, slug: 'banana', label: 'Banán', bg: '#FFFDF2', border: '#FFA200', accent: '#D96B00' },
      { index: 3, slug: 'king', label: 'Král', bg: '#FFF8FC', border: '#FF2E93', accent: '#CC0066' },
      { index: 4, slug: 'pirate', label: 'Pirát', bg: '#FFF8F8', border: '#FF2A44', accent: '#C8001A' },
      { index: 5, slug: 'firefighter', label: 'Hasič', bg: '#FFF7F7', border: '#FF3B30', accent: '#C7150A' },
      { index: 6, slug: 'doctor', label: 'Doktor', bg: '#F5FFFD', border: '#00E0C6', accent: '#009E8C' },
      { index: 7, slug: 'chef', label: 'Kuchař', bg: '#F8FBFF', border: '#64748B', accent: '#334155' },
      { index: 8, slug: 'hero', label: 'Superhrdina', bg: '#F8F8FF', border: '#5E60CE', accent: '#3A0CA3' },
      { index: 9, slug: 'hawaii', label: 'Havajský', bg: '#F6FFF8', border: '#18E052', accent: '#00A832' },
      { index: 10, slug: 'detective', label: 'Detektiv', bg: '#FCF8FF', border: '#A855F7', accent: '#7E22CE' },
      { index: 11, slug: 'music', label: 'DJ Hudebník', bg: '#F5FEFF', border: '#00D2FF', accent: '#008BB8' },
      { index: 12, slug: 'love', label: 'Zamilovaný', bg: '#FFF7FA', border: '#FF3877', accent: '#D6004A' },
      { index: 13, slug: 'sleepy', label: 'Spánek', bg: '#F5FBFF', border: '#00A6FF', accent: '#006CC2' },
      { index: 14, slug: 'icecream', label: 'Zmrzlinář', bg: '#FFFBF5', border: '#FF7A1A', accent: '#D94800' },
      { index: 15, slug: 'sport', label: 'Sportovec', bg: '#FAFFF5', border: '#7AE500', accent: '#4FA300' },
      { index: 16, slug: 'goofy', label: 'Klaun', bg: '#FFFEF2', border: '#F5B800', accent: '#B87B00' },
      { index: 17, slug: 'purple', label: 'Fialový zlý', bg: '#FCF6FF', border: '#B517FF', accent: '#7B00C2' },
      { index: 18, slug: 'ninja', label: 'Ninja', bg: '#FFF8F8', border: '#E63946', accent: '#9B111E' },
      { index: 19, slug: 'astronaut', label: 'Astronaut', bg: '#F5FDFF', border: '#00C2FF', accent: '#0077B6' },
      { index: 20, slug: 'cowboy', label: 'Kovboj', bg: '#FFFDF4', border: '#E07A16', accent: '#A64B00' },
      { index: 21, slug: 'santa', label: 'Santa', bg: '#FFF7F9', border: '#FF1F40', accent: '#B8001F' },
      { index: 22, slug: 'rocker', label: 'Rocker', bg: '#FFF8FD', border: '#FF0080', accent: '#B8005C' },
      { index: 23, slug: 'wizard', label: 'Kouzelník', bg: '#F8F7FF', border: '#6C4BFF', accent: '#4318FF' },
    ],
  },
  capybara: {
    id: 'capybara',
    name: 'Capybary',
    shortName: 'Capybary',
    tagline: '24 pohodářek v akci',
    hasPngAssets: true,
    desktopBackdrop:
      'radial-gradient(circle at 22% 16%, #14787a 0%, #1a2d54 52%, #0b1126 100%)',
    shellBg: 'linear-gradient(180deg, #135969 0%, #131c40 100%)',
    boardBg: '#0c152b',
    boardSlotBg: 'rgba(26, 94, 112, 0.36)',
    boardBorder: 'rgba(66, 232, 255, 0.38)',
    hudBg: 'rgba(15, 42, 61, 0.96)',
    hudBorder: 'rgba(104, 238, 255, 0.25)',
    accentHex: '#FF951A',
    accentDarkHex: '#BD5200',
    beamOuter: '#3CEBFF',
    beamCore: '#FFFFFF',
    themeColor: '#135969',
    previewIndices: [0, 17, 19],
    tiles: [
      { index: 0, slug: 'orange', label: 'S pomerančem', bg: '#FFFDF4', border: '#FF7A00', accent: '#D95300' },
      { index: 1, slug: 'onsen', label: 'V horkém prameni', bg: '#F5FBFF', border: '#00C2FF', accent: '#007ECC' },
      { index: 2, slug: 'shades', label: 'Sluneční brýle', bg: '#FFFEF2', border: '#FFD000', accent: '#D49800' },
      { index: 3, slug: 'sleepy', label: 'Spící', bg: '#FBF8FF', border: '#9D4EDD', accent: '#6B21A8' },
      { index: 4, slug: 'guitar', label: 'S kytarou', bg: '#FFF8F8', border: '#FF4757', accent: '#C81D2E' },
      { index: 5, slug: 'frog-hat', label: 'S žabkou', bg: '#F6FFF8', border: '#20E34E', accent: '#00A82D' },
      { index: 6, slug: 'boba', label: 'S boba čajem', bg: '#FFF8FC', border: '#FF3E9D', accent: '#CC006B' },
      { index: 7, slug: 'ducky', label: 'S kachničkou', bg: '#FFFEF2', border: '#FFBE0B', accent: '#CC8A00' },
      { index: 8, slug: 'chef', label: 'Šéfkuchař', bg: '#F8FBFF', border: '#64748B', accent: '#334155' },
      { index: 9, slug: 'wizard', label: 'Čaroděj', bg: '#F7F8FF', border: '#5E60CE', accent: '#3A0CA3' },
      { index: 10, slug: 'strawberry', label: 'S jahodou', bg: '#FFF7F9', border: '#FF2A55', accent: '#C7002B' },
      { index: 11, slug: 'beanie', label: 'Zimní čepice', bg: '#F5FFFE', border: '#00D9B8', accent: '#009680' },
      { index: 12, slug: 'flower', label: 'S květinou', bg: '#FAFFF5', border: '#7AE500', accent: '#4FA300' },
      { index: 13, slug: 'astro', label: 'Astronaut', bg: '#F5FEFF', border: '#00D4FF', accent: '#0088B8' },
      { index: 14, slug: 'reader', label: 'S knihou', bg: '#FFFDF4', border: '#F59E0B', accent: '#B45309' },
      { index: 15, slug: 'royal', label: 'Královská', bg: '#FFF8FF', border: '#DF2EFF', accent: '#A300C9' },
      { index: 16, slug: 'melon', label: 'V melounu', bg: '#F5FFFA', border: '#00D97E', accent: '#009654' },
      { index: 17, slug: 'butterfly', label: 'S motýlkem', bg: '#FCF8FF', border: '#B54BFF', accent: '#7E00CC' },
      { index: 18, slug: 'surfer', label: 'Surfař', bg: '#F4FBFF', border: '#00A8FF', accent: '#0068B8' },
      { index: 19, slug: 'donut', label: 'S koblihou', bg: '#FFF8FC', border: '#FF33A8', accent: '#CC0075' },
      { index: 20, slug: 'pizza', label: 'S pizzou', bg: '#FFFBF3', border: '#FF6B00', accent: '#CC4100' },
      { index: 21, slug: 'bath', label: 'V bublinkách', bg: '#F7FBFF', border: '#4CC9F0', accent: '#0088C7' },
      { index: 22, slug: 'pilot', label: 'Pilot', bg: '#FFFBF6', border: '#E85D04', accent: '#A83800' },
      { index: 23, slug: 'pumpkin', label: 'Dýňová', bg: '#FFFBF2', border: '#FF7B00', accent: '#CC4E00' },
    ],
  },
};

export const THEME_LIST: ThemeConfig[] = [
  THEMES.animals,
  THEMES.minions,
  THEMES.capybara,
];
