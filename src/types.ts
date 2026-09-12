export interface TelegramPollOption {
  text: string;
  votes: number;
  percentage: number;
  isChosen?: boolean;
}

export interface TelegramPollData {
  question: string;
  options: TelegramPollOption[];
  totalVotes: number;
  time?: string;
  votersAvatars?: string[];
}

export interface ArticleUpdate {
  id: string;
  time: string;
  title?: string;
  text: string;
  timestamp?: number;
}

export interface ArticleComment {
  id: string;
  author: string;
  role?: string;
  text: string;
  date: string;
  timestamp: number;
  flagEmoji?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  subtitle?: string;
  date: string;
  timestamp: number;
  category: 'Администрация' | 'Политика и Власть' | 'Война и Правила' | 'Территории и Дипломатия' | 'Опросы и Протесты' | 'Срочно';
  urgency: 'BREAKING' | 'OFFICIAL' | 'REGULAR';
  countriesInvolved: string[];
  figuresInvolved: string[];
  author: string;
  content: string[];
  poll?: TelegramPollData;
  imageUrl?: string;
  imageCaption?: string;
  isPinned?: boolean;
  viewsCount?: number;
  updates?: ArticleUpdate[];
  comments?: ArticleComment[];
  updatedAt?: number;
}

export interface RPCountry {
  id: string;
  name: string;
  shortName: string;
  playerNick: string;
  status: 'active' | 'dissolved' | 'in_crisis' | 'disputed';
  statusLabel: string;
  description: string;
  territoryNotes?: string;
  flagEmoji?: string;
}
