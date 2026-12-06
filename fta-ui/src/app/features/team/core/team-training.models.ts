export interface TeamOption {
  id: string;
  name: string;
  city: string;
}

export interface TeamPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface TeamTrainingSession {
  id: string;
  date: string;
  duration: number;
  exerciseType: string;
  teamId: string;
  fieldId: string;
  fieldName?: string;
}

export interface TeamTrainingStatistics {
  totalSessions: number;
  upcomingSessions: number;
  completedSessions: number;
  sessionsLast30Days: number;
  sessionsThisMonth: number;
  totalMinutes: number;
  totalHours: number;
  averageDurationMinutes: number;
  completionRate: number;
  nextSessionDate: string | null;
  exerciseTypeDistribution: Record<string, number>;
  fieldUsage: Record<string, number>;
}
