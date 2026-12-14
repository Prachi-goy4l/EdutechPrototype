import {
  Assessment,
  Assignment,
  AttendanceRecord,
  Batch,
  ClassSession,
  LiveSession,
  Notification,
  Question,
  StudentBatch,
  StudentPerformance,
  Submission,
  User,
} from '@/types';

export const INITIAL_STUDENTS: User[] = [];
export const INITIAL_INSTRUCTORS: User[] = [];
export const INITIAL_STUDENT_BATCHES: StudentBatch[] = [];
export const INITIAL_BATCHES: Batch[] = [];
export const INITIAL_QUESTIONS: Question[] = [];
export const INITIAL_ASSESSMENTS: Assessment[] = [];
export const INITIAL_SUBMISSIONS: Submission[] = [];
export const INITIAL_ASSIGNMENTS: Assignment[] = [];
export const INITIAL_CLASSES: ClassSession[] = [];
export const INITIAL_ATTENDANCE: AttendanceRecord[] = [];
export const INITIAL_NOTIFICATIONS: Notification[] = [];

export const INITIAL_LIVE_SESSION: LiveSession = {
  id: '',
  batchId: '',
  batchName: '',
  assessmentId: '',
  assessmentTitle: '',
  title: 'No Active Live Session',
  instructorId: '',
  instructorName: '',
  startTime: '',
  status: 'ENDED',
  activeParticipants: 0,
  totalParticipants: 0,
  students: [],
};

export const MOCK_STUDENT_PERFORMANCE: StudentPerformance = {
  studentId: '',
  overallScore: 0,
  problemsSolved: 0,
  totalProblems: 0,
  assessmentsCompleted: 0,
  totalAssessments: 0,
  currentStreak: 0,
  longestStreak: 0,
  hoursSpent: 0,
  successRate: 0,
  skills: [],
  topicPerformance: [],
  scoreTrend: [],
  submissionActivity: [],
};
