
import { Category } from './types';

export const CATEGORIES: Category[] = [
  Category.PERSONAL,
  Category.PROFESSIONAL,
  Category.OPTIONAL,
  Category.GROWTH,
  Category.FAMILY
];

export const FAMILY_MEMBERS = ["Member 1", "Member 2", "Member 3", "Member 4", "Member 5", "Member 6"];

// Default password updated to 1234 for temporary version
export const APP_PASSWORD = "1234"; 

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.PERSONAL]: 'bg-rose-50 border-rose-200 text-rose-700',
  [Category.PROFESSIONAL]: 'bg-blue-50 border-blue-200 text-blue-700',
  [Category.FAMILY]: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  [Category.GROWTH]: 'bg-amber-50 border-amber-200 text-amber-700',
  [Category.OPTIONAL]: 'bg-slate-50 border-slate-200 text-slate-700'
};

export const CATEGORY_ACCENTS: Record<Category, string> = {
  [Category.PERSONAL]: 'bg-rose-500',
  [Category.PROFESSIONAL]: 'bg-blue-500',
  [Category.FAMILY]: 'bg-emerald-500',
  [Category.GROWTH]: 'bg-amber-500',
  [Category.OPTIONAL]: 'bg-slate-500'
};

export const INITIAL_GOALS = [
  "Complete a 30-day movement challenge",
  "Schedule coffee with a mentor",
  "Try a completely new hobby just for fun",
  "Read one book outside your comfort zone",
  "Host a gadget-free dinner with loved ones"
];
