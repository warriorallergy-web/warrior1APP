
export interface Profile {
  id: string;
  name: string;
  allergies: string[]; // Updated to multiple allergies
  enabled: boolean;
  groupId?: string;
}

export interface Group {
  id: string;
  name: string;
  enabled: boolean;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  productName: string;
  isSafe: boolean;
  allergensFound: string[];
  imageUrl?: string;
}

export interface User {
  email: string;
}

export interface AnalysisResult {
  productName: string;
  isSafe: boolean;
  allergensFound: string[];
  summary: string;
}
