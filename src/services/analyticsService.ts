import { StudentPerformance } from '@/types';
import { MOCK_STUDENT_PERFORMANCE } from './mockData';

export interface AdminAnalytics {
  totalStudents: number;
  totalInstructors: number;
  activeBatches: number;
  activeAssessments: number;
  totalSubmissions: number;
  platformPassRate: number;
  studentGrowth: { month: string; students: number }[];
  submissionTrend: { date: string; accepted: number; failed: number }[];
  languageDistribution: { language: string; percentage: number; count: number }[];
  batchPerformance: { name: string; avgScore: number; completionRate: number }[];
}

export interface InstructorAnalytics {
  activeStudents: number;
  activeTests: number;
  averageScore: number;
  completionRate: number;
  batchScoreTrend: { week: string; score: number }[];
  weakTopics: { topic: string; score: number; failureRate: number }[];
  strongTopics: { topic: string; score: number; passRate: number }[];
  strugglingStudents: { name: string; email: string; avgScore: number; missedDeadlines: number }[];
}

class AnalyticsService {
  async getStudentPerformance(studentId: string = ''): Promise<StudentPerformance> {
    return {
      ...JSON.parse(JSON.stringify(MOCK_STUDENT_PERFORMANCE)),
      studentId,
    };
  }

  async getAdminAnalytics(): Promise<AdminAnalytics> {
    return {
      totalStudents: 0,
      totalInstructors: 0,
      activeBatches: 0,
      activeAssessments: 0,
      totalSubmissions: 0,
      platformPassRate: 0,
      studentGrowth: [],
      submissionTrend: [],
      languageDistribution: [],
      batchPerformance: [],
    };
  }

  async getInstructorAnalytics(): Promise<InstructorAnalytics> {
    return {
      activeStudents: 0,
      activeTests: 0,
      averageScore: 0,
      completionRate: 0,
      batchScoreTrend: [],
      weakTopics: [],
      strongTopics: [],
      strugglingStudents: [],
    };
  }
}

export const analyticsService = new AnalyticsService();
