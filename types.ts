export enum Category {
  PERSONAL = 'Personal',
  PROFESSIONAL = 'Professional',
  FAMILY = 'Family',
  GROWTH = 'Growth',
  OPTIONAL = 'Optional'
}

export interface Goal {
  id: string;
  text: string;
  isCompleted: boolean;
  category: Category;
  row: number;
  col: number;
}

export interface Reward {
  id: string;
  type: 'row' | 'column' | 'diagonal' | 'full';
  index: number;
  description: string;
  isClaimed: boolean;
}

export interface BingoalCard {
  id: string;
  ownerName: string;
  year: number;
  goals: Goal[];
  rewards: Reward[];
}

export interface AISuggestionResponse {
  suggestions: string[];
}