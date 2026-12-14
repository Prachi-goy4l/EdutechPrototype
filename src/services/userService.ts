import { User } from '@/types';
import { INITIAL_STUDENTS, INITIAL_INSTRUCTORS } from './mockData';

class UserService {
  private students: User[] = [...INITIAL_STUDENTS];
  private instructors: User[] = [...INITIAL_INSTRUCTORS];

  async getStudents(): Promise<User[]> {
    return [...this.students];
  }

  async getStudentById(id: string): Promise<User | undefined> {
    return this.students.find((s) => s.id === id);
  }

  async createStudent(data: Partial<User>): Promise<User> {
    const newStudent: User = {
      id: `usr_stud_${Date.now()}`,
      name: data.name || '',
      email: data.email || '',
      role: 'STUDENT',
      avatar: data.avatar || '',
      status: data.status || 'ACTIVE',
      joinedDate: new Date().toISOString().split('T')[0],
      batchIds: data.batchIds || [],
      batchName: data.batchName || '',
      performanceScore: data.performanceScore ?? 0,
      phone: data.phone,
      bio: data.bio,
    };
    this.students.unshift(newStudent);
    return newStudent;
  }

  async updateStudent(id: string, updates: Partial<User>): Promise<User> {
    const idx = this.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Student not found');
    this.students[idx] = { ...this.students[idx], ...updates };
    return this.students[idx];
  }

  async deleteStudent(id: string): Promise<boolean> {
    this.students = this.students.filter((s) => s.id !== id);
    return true;
  }

  async getInstructors(): Promise<User[]> {
    return [...this.instructors];
  }

  async getInstructorById(id: string): Promise<User | undefined> {
    return this.instructors.find((i) => i.id === id);
  }

  async createInstructor(data: Partial<User>): Promise<User> {
    const newInstructor: User = {
      id: `usr_inst_${Date.now()}`,
      name: data.name || '',
      email: data.email || '',
      role: 'INSTRUCTOR',
      avatar: data.avatar || '',
      status: data.status || 'ACTIVE',
      joinedDate: new Date().toISOString().split('T')[0],
      assignedBatchesCount: data.assignedBatchesCount ?? 0,
      totalStudentsCount: data.totalStudentsCount ?? 0,
      phone: data.phone,
      bio: data.bio,
    };
    this.instructors.unshift(newInstructor);
    return newInstructor;
  }

  async updateInstructor(id: string, updates: Partial<User>): Promise<User> {
    const idx = this.instructors.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Instructor not found');
    this.instructors[idx] = { ...this.instructors[idx], ...updates };
    return this.instructors[idx];
  }
}

export const userService = new UserService();
