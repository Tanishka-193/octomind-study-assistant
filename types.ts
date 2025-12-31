
export type ThemeMood = 
  | 'ALGAE' 
  | 'DUNE' 
  | 'CORAL' 
  | 'LAVENDER' 
  | 'ARIEL' 
  | 'CASPIAN' 
  | 'ORCA' 
  | 'PEARL'
  | 'PACIFIC'
  | 'WINTER';

export type AppearanceMode = 'light' | 'dark';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string;
  timestamp: number;
}

export interface CalendarEvent {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  text: string;
  type: 'Class' | 'Event' | 'Task' | 'Test' | 'Attendance';
  isAttended?: boolean;
}

export interface UserState {
  name: string;
  email?: string;
  phone?: string;
  password?: string;
  points: number;
  progress: number;
  todos: TodoItem[];
  events: CalendarEvent[];
  attendance: Record<string, boolean>; // Map of YYYY-MM-DD to boolean
  notes: string;
  isLoggedIn: boolean;
  isVerified: boolean;
  isFocusMode: boolean;
  focusDuration: number; // in minutes
  chatHistory: ChatMessage[];
  gameScores: Record<string, number>;
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  date: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
}

export interface VideoResource {
  title: string;
  url: string;
}
