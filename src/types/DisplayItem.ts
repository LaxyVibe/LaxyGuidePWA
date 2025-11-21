export interface Coordinates {
  lat: number;
  lng: number;
}

export interface DisplayItem {
  title: string;
  shortTitle: string;
  slug: string;
  category: string;
  year: number;
  location: string;
  coordinates?: Coordinates;
  tags: string[];
  images: string[];
  audio?: string;
  content: string;
  fileName: string;
}

export interface DisplayItemMeta {
  title: string;
  shortTitle: string;
  slug: string;
  category: string;
  year: number;
  location: string;
  coordinates?: Coordinates;
  tags: string[];
  images: string[];
  audio?: string;
}
