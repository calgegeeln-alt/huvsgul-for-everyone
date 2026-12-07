export type NavSection =
  | 'home'
  | 'route'
  | 'places'
  | 'gallery'
  | 'program'
  | 'learn'
  | 'contact';

export type PlaceCategory =
  | 'all'
  | 'saved'
  | 'lake'
  | 'mountain'
  | 'history'
  | 'cave'
  | 'river'
  | 'city';

export type EmblemType =
  | 'lake'
  | 'mountain'
  | 'history'
  | 'cave'
  | 'river'
  | 'city';

export interface RouteStop {
  step: number;
  id: string;
  placeId: string;
  shortName: string;
  routeStatement: string;
  soum: string;
  dayLabel: string;
  distanceFromPrevKm: number;
  driveDuration: string;
  elevationM: number;
  transport: string;
  summary: string;
  studentTask: string;
  teacherNote: string;
  mapX: number;
  mapY: number;
  labelOffset?: { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' };
}

export interface Destination {
  id: string;
  stepNumbers: number[];
  name: string;
  soum: string;
  category: Exclude<PlaceCategory, 'all' | 'saved'>;
  categoryLabel: string;
  emblem: EmblemType;
  featuredOnHome?: boolean;
  shortDesc: string;
  fullDesc: string;
  image: string;
  imageAlt: string;
  elevationM: number;
  bestSeason: string;
  distanceFromMurunKm: number;
  difficulty: 'Хялбар' | 'Дунд' | 'Ахисан';
  highlights: string[];
  wildlife: string[];
  funFact: string;
  coordinates: string;
}

export interface NewsItem {
  id: string;
  date: string;
  category: string;
  title: string;
  excerpt: string;
  body: string[];
  image: string;
  author: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  location: string;
  category: Exclude<PlaceCategory, 'all' | 'saved'>;
  categoryLabel: string;
  image: string;
  caption: string;
  season: string;
  photographer: string;
  placeId: string;
  defaultLikes: number;
}

export interface ScheduleDay {
  day: number;
  title: string;
  route: string;
  overnight: string;
  activities: {
    time: string;
    title: string;
    detail: string;
  }[];
}

export interface PackingItem {
  id: string;
  name: string;
  category: 'Хувцас' | 'Сургалт' | 'Аюулгүй байдал' | 'Хувийн хэрэгсэл';
  required: boolean;
  note?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedPlace: string;
}

export type SeasonKey = 'summer' | 'autumn' | 'winter' | 'spring';

export interface SeasonWeather {
  key: SeasonKey;
  label: string;
  months: string;
  dayTemp: string;
  nightTemp: string;
  lakeState: string;
  precip: string;
  tip: string;
  rating: string;
}
