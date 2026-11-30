// src/api/types.ts

export interface DailyDuration {
  from: number;
  to: number;
}

export interface Course {
  _id: string;
  nameRU: string;
  nameEN: string;
  description: string;
  directions: string[];
  fitting: string[];
  dailyDurationInMinutes: DailyDuration;
  durationInDays: number;
  difficulty: string;
  workouts: string[];
  order: number;
  __v?: number;
}


export interface AuthResponse {
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
}

export interface ApiError {
  message: string;
  status?: number;
}
export interface User {
  id: number | string;
  login: string; // email
  email?: string;
  selectedCourses?: string[]; // <-- ЭТА СТРОКА ДОЛЖНА БЫТЬ
}
export interface UserProfile {
  email: string;
  selectedCourses: string[];
}
