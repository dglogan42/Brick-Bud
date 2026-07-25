export interface Figure {
  id: string;
  name: string;
}

export interface Series {
  id: string;
  number: number;
  name: string;
  releaseYear: number;
  figures: Figure[];
}

export interface FigureRecord {
  owned: boolean;
  wishlist: boolean;
  purchasePrice?: number;
  estimatedValue?: number;
  notes?: string;
}

export type CollectionState = Record<string, FigureRecord>;
