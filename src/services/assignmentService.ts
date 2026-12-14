import { Assignment, AssignmentSubmission } from '@/types';
import { INITIAL_ASSIGNMENTS } from './mockData';

class AssignmentService {
  private assignments: Assignment[] = [...INITIAL_ASSIGNMENTS];
  private submissions: AssignmentSubmission[] = [];

  async getAssignments(batchId?: string): Promise<Assignment[]> {
    if (batchId) {
      return this.assignments.filter((a) => a.batchId === batchId);
    }
    return [...this.assignments];
  }

  async getAssignmentById(id: string): Promise<Assignment | undefined> {
    return this.assignments.find((a) => a.id === id);
  }

  async createAssignment(data: Partial<Assignment>): Promise<Assignment> {
    const newAsg: Assignment = {
      id: `asg_${Date.now()}`,
      batchId: data.batchId || '',
      batchName: data.batchName || '',
      title: data.title || 'Untitled Assignment',
      description: data.description || '',
      dueDate: data.dueDate || new Date(Date.now() + 7 * 86400000).toISOString(),
      totalPoints: data.totalPoints || 100,
      status: data.status || 'ACTIVE',
      submissionsCount: 0,
      totalStudents: data.totalStudents ?? 0,
      tags: data.tags || [],
      createdAt: new Date().toISOString(),
      attachments: data.attachments || [],
    };
    this.assignments.unshift(newAsg);
    return newAsg;
  }

  async submitAssignment(
    data: Omit<AssignmentSubmission, 'id' | 'submittedAt' | 'status'>
  ): Promise<AssignmentSubmission> {
    const newSub: AssignmentSubmission = {
      ...data,
      id: `asub_${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'SUBMITTED',
    };
    this.submissions.unshift(newSub);
    const asg = this.assignments.find((a) => a.id === data.assignmentId);
    if (asg) asg.submissionsCount++;
    return newSub;
  }

  async getSubmissionsForAssignment(assignmentId: string): Promise<AssignmentSubmission[]> {
    return this.submissions.filter((s) => s.assignmentId === assignmentId);
  }

  async getStudentSubmission(
    assignmentId: string,
    studentId: string
  ): Promise<AssignmentSubmission | undefined> {
    return this.submissions.find(
      (s) => s.assignmentId === assignmentId && s.studentId === studentId
    );
  }
}

export const assignmentService = new AssignmentService();
