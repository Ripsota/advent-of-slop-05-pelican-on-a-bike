export type StreetZoneId = 'nowy-swiat' | 'krakowskie' | 'plac-zamkowy';

export type ItemId =
  | 'paczki'
  | 'book'
  | 'ribbon'
  | 'lantern'
  | 'carp'
  | 'grzaniec';

export interface InventoryItem {
  id: ItemId;
  name: string;
  emoji: string;
  description: string;
}

export interface Landmark {
  id: string;
  name: string;
  polishName: string;
  x: number;
  zone: StreetZoneId;
  kind:
    | 'palm'
    | 'blikle'
    | 'kamienice'
    | 'copernicus'
    | 'holy-cross'
    | 'university'
    | 'bristol'
    | 'presidential'
    | 'st-anne'
    | 'column'
    | 'castle'
    | 'tree';
}

export type PortraitId =
  | 'zosia'
  | 'marek'
  | 'carolers'
  | 'janusz'
  | 'halina'
  | 'stefan'
  | 'carp';

export type TaskKind =
  | 'pastry-box'
  | 'book-match'
  | 'bell-rhythm'
  | 'light-strand'
  | 'carp-bowl'
  | 'mulled-wine';

export interface QuizChoice {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export interface EncounterDef {
  id: string;
  order: number;
  x: number;
  zone: StreetZoneId;
  locationLabel: string;
  npcName: string;
  npcRole: string;
  portrait: PortraitId;
  greeting: string;
  questionPrompt: string;
  choices: QuizChoice[];
  taskPrompt: string;
  taskKind: TaskKind;
  rewardItem: InventoryItem;
  completionText: string;
  carpLine?: string;
}

export interface WorldParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

export interface FloatingNote {
  x: number;
  y: number;
  vy: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
}
