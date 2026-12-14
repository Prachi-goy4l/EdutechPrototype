import { University, College, Department, User } from '@/types';

export const DEFAULT_UNIVERSITY: University = {
  id: 'univ_default',
  name: '',
  code: '',
  domain: '',
  establishedYear: new Date().getFullYear(),
  chancellorName: '',
  location: '',
  totalCollegesCount: 0,
  totalStudentsCount: 0,
  totalFacultyCount: 0,
  totalCoordinatorsCount: 0,
  totalAssessmentsCount: 0,
  status: 'ACTIVE',
  createdAt: new Date().toISOString().split('T')[0],
};

export const INITIAL_COLLEGES: College[] = [];
export const INITIAL_DEPARTMENTS: Department[] = [];
export const INITIAL_COORDINATORS: User[] = [];

export interface UniversityAnalyticsOverview {
  university: University;
  totalColleges: number;
  totalStudents: number;
  totalInstructors: number;
  totalCoordinators: number;
  totalAssessments: number;
  totalBatches: number;
  overallAverageScore: number;
  overallPassRate: number;
  activeLiveSessions: number;
  collegePerformance: {
    collegeId: string;
    collegeName: string;
    collegeCode: string;
    studentsCount: number;
    instructorsCount: number;
    avgScore: number;
    passRate: number;
    submissionsCount: number;
    status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  }[];
  departmentDistribution: {
    department: string;
    college: string;
    students: number;
    faculty: number;
    avgScore: number;
  }[];
  monthlyPerformanceTrend: {
    month: string;
    ACET: number;
    AIAC: number;
    SSCA: number;
    average: number;
  }[];
  recentActivity: {
    id: string;
    timestamp: string;
    collegeName: string;
    action: string;
    details: string;
    type: 'ASSESSMENT' | 'COLLEGE' | 'USER' | 'SYSTEM' | 'SECURITY';
  }[];
}

class UniversityService {
  private university: University = { ...DEFAULT_UNIVERSITY };
  private colleges: College[] = [...INITIAL_COLLEGES];
  private departments: Department[] = [...INITIAL_DEPARTMENTS];
  private coordinators: User[] = [...INITIAL_COORDINATORS];

  async getUniversity(): Promise<University> {
    return {
      ...this.university,
      totalCollegesCount: this.colleges.length,
      totalStudentsCount: this.colleges.reduce((acc, c) => acc + c.studentsCount, 0),
      totalFacultyCount: this.colleges.reduce((acc, c) => acc + c.instructorsCount, 0),
      totalCoordinatorsCount: this.colleges.reduce((acc, c) => acc + c.coordinatorsCount, 0),
    };
  }

  async updateUniversity(updates: Partial<University>): Promise<University> {
    this.university = { ...this.university, ...updates };
    return this.university;
  }

  async getColleges(): Promise<College[]> {
    return [...this.colleges];
  }

  async getCollegeById(id: string): Promise<College | undefined> {
    return this.colleges.find((c) => c.id === id);
  }

  async createCollege(data: Partial<College>): Promise<College> {
    const newCollege: College = {
      id: `college_${Date.now()}`,
      universityId: this.university.id,
      universityName: this.university.name,
      name: data.name || '',
      code: (data.code || '').toUpperCase(),
      slug: (data.name || 'college').toLowerCase().replace(/\s+/g, '-'),
      campusLocation: data.campusLocation || '',
      deanName: data.deanName || '',
      deanEmail: data.deanEmail || '',
      departmentsCount: data.departments?.length || 0,
      departments: data.departments || [],
      coordinatorsCount: data.coordinatorsCount || 0,
      instructorsCount: data.instructorsCount || 0,
      studentsCount: data.studentsCount || 0,
      batchesCount: data.batchesCount || 0,
      assessmentsCount: 0,
      avgPerformanceScore: 0,
      status: data.status || 'ACTIVE',
      establishedYear: data.establishedYear || new Date().getFullYear(),
      contactEmail: data.contactEmail || '',
      contactPhone: data.contactPhone || '',
      website: data.website || '',
      createdAt: new Date().toISOString().split('T')[0],
    };
    this.colleges.push(newCollege);
    return newCollege;
  }

  async updateCollege(id: string, updates: Partial<College>): Promise<College> {
    const idx = this.colleges.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('College not found');
    this.colleges[idx] = { ...this.colleges[idx], ...updates };
    return this.colleges[idx];
  }

  async toggleCollegeStatus(id: string): Promise<College> {
    const idx = this.colleges.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('College not found');
    const newStatus = this.colleges[idx].status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.colleges[idx] = { ...this.colleges[idx], status: newStatus };
    return this.colleges[idx];
  }

  async deleteCollege(id: string): Promise<boolean> {
    this.colleges = this.colleges.filter((c) => c.id !== id);
    return true;
  }

  async getDepartments(collegeId?: string): Promise<Department[]> {
    if (collegeId) {
      return this.departments.filter((d) => d.collegeId === collegeId);
    }
    return [...this.departments];
  }

  async createDepartment(data: Partial<Department>): Promise<Department> {
    const college = this.colleges.find((c) => c.id === data.collegeId) || this.colleges[0];
    const newDept: Department = {
      id: `dept_${Date.now().toString().slice(-6)}`,
      collegeId: college?.id || data.collegeId || '',
      collegeName: college?.name || data.collegeName || '',
      universityId: this.university.id,
      name: data.name || '',
      code: (data.code || '').toUpperCase(),
      headOfDepartment: data.headOfDepartment || '',
      hodEmail: data.hodEmail || '',
      coordinatorName: data.coordinatorName || '',
      coordinatorEmail: data.coordinatorEmail || '',
      facultyCount: data.facultyCount || 0,
      studentCount: data.studentCount || 0,
      batchesCount: data.batchesCount || 0,
      activeAssessmentsCount: 0,
      avgPassRate: 0,
      status: data.status || 'ACTIVE',
      description: data.description || '',
      createdAt: new Date().toISOString().split('T')[0],
    };
    this.departments.push(newDept);
    return newDept;
  }

  async getCoordinators(collegeId?: string): Promise<User[]> {
    if (collegeId) {
      return this.coordinators.filter((c) => c.collegeId === collegeId);
    }
    return [...this.coordinators];
  }

  async getUniversityAnalytics(): Promise<UniversityAnalyticsOverview> {
    const totalStudents = this.colleges.reduce((acc, c) => acc + c.studentsCount, 0);
    const totalInstructors = this.colleges.reduce((acc, c) => acc + c.instructorsCount, 0);
    const totalCoordinators = this.colleges.reduce((acc, c) => acc + c.coordinatorsCount, 0);
    const totalAssessments = this.colleges.reduce((acc, c) => acc + c.assessmentsCount, 0);
    const totalBatches = this.colleges.reduce((acc, c) => acc + c.batchesCount, 0);

    const collegePerformance = this.colleges.map((c) => ({
      collegeId: c.id,
      collegeName: c.name,
      collegeCode: c.code,
      studentsCount: c.studentsCount,
      instructorsCount: c.instructorsCount,
      avgScore: c.avgPerformanceScore,
      passRate: Math.round(c.avgPerformanceScore * 0.96 * 10) / 10,
      submissionsCount: 0,
      status: c.status,
    }));

    const departmentDistribution = this.departments.map((d) => ({
      department: d.name,
      college: d.collegeName,
      students: d.studentCount,
      faculty: d.facultyCount,
      avgScore: d.avgPassRate,
    }));

    const overallAverageScore =
      this.colleges.length > 0
        ? Math.round(
            (this.colleges.reduce((sum, c) => sum + c.avgPerformanceScore, 0) /
              this.colleges.length) *
              10
          ) / 10
        : 0;

    return {
      university: this.university,
      totalColleges: this.colleges.length,
      totalStudents,
      totalInstructors,
      totalCoordinators,
      totalAssessments,
      totalBatches,
      overallAverageScore,
      overallPassRate: 0,
      activeLiveSessions: 0,
      collegePerformance,
      departmentDistribution,
      monthlyPerformanceTrend: [],
      recentActivity: [],
    };
  }
}

export const universityService = new UniversityService();
