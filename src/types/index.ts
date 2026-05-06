export type UserRole = 'admin' | 'student';
export type AuthProvider = 'password' | 'google.com' | 'github.com';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  googleId?: string;
  authProvider: AuthProvider;
  createdAt: any;
  updatedAt: any;
  lastLoginAt: any;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  difficulty: 'beginner' | 'intermediate' | 'expert';
  category?: string;
  isAIPowered?: boolean;
  isPublished: boolean;
  createdAt: any;
  updatedAt: any;
}

export type LessonLevel = 'easy' | 'intermediate' | 'difficult';

export interface Lesson {
  id: string;
  title: string;
  content: string;
  level: LessonLevel;
  order: number;
  videoUrl?: string;
  imageUrl?: string;
}

export interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface Evaluation {
  id: string;
  type: 'quiz' | 'final';
  afterLevel: LessonLevel;
  questions: Question[];
}

export interface UserProgress {
  id: string;
  userId: string;
  courseId: string;
  completedLessons: string[];
  currentLevel: LessonLevel;
  quizScores: { [quizId: string]: number };
  isFinished: boolean;
  certificateId?: string;
  lastUpdated: any;
}

export interface Certificate {
  id: string;
  userId: string;
  userName: string;
  courseId: string;
  courseTitle: string;
  completionDate: string;
  verificationCode: string;
}
