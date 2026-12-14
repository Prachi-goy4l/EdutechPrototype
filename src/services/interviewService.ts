import { BatchInterview, InterviewCandidateSlot } from '@/types';

const INITIAL_BATCH_INTERVIEWS: BatchInterview[] = [];

class InterviewService {
  private interviews: BatchInterview[] = [...INITIAL_BATCH_INTERVIEWS];

  async getInterviews(): Promise<BatchInterview[]> {
    return [...this.interviews];
  }

  async getInterviewsByBatch(batchId: string): Promise<BatchInterview[]> {
    return this.interviews.filter((item) => item.batchId === batchId);
  }

  async getInterviewsByInstructor(instructorId: string): Promise<BatchInterview[]> {
    return this.interviews.filter((item) => item.instructorId === instructorId);
  }

  async getInterviewById(id: string): Promise<BatchInterview | undefined> {
    return this.interviews.find((item) => item.id === id);
  }

  async createInterview(data: Partial<BatchInterview>): Promise<BatchInterview> {
    const totalSlots = data.candidateSlots?.length || data.totalSlots || 0;
    const bookedSlots = data.candidateSlots?.filter((s) => s.studentId).length || 0;
    const completedSlots = data.candidateSlots?.filter((s) => s.status === 'COMPLETED').length || 0;

    const newInterview: BatchInterview = {
      id: `int_${Date.now()}`,
      title: data.title || 'Technical Interview',
      type: data.type || 'MOCK_TECHNICAL',
      batchId: data.batchId || '',
      batchName: data.batchName || '',
      batchCode: data.batchCode || '',
      instructorId: data.instructorId || '',
      instructorName: data.instructorName || '',
      instructorAvatar: data.instructorAvatar || '',
      instructorEmail: data.instructorEmail || '',
      scheduledDate: data.scheduledDate || new Date().toISOString().split('T')[0],
      startTime: data.startTime || '14:00',
      endTime: data.endTime || '17:00',
      durationPerSlotMinutes: data.durationPerSlotMinutes || 45,
      status: data.status || 'SCHEDULED',
      description: data.description || '',
      meetingUrl: data.meetingUrl || '',
      targetTopics: data.targetTopics || [],
      candidateSlots: data.candidateSlots || [],
      totalSlots,
      bookedSlots,
      completedSlots,
      instructions: data.instructions || '',
      createdAt: new Date().toISOString().split('T')[0],
    };

    this.interviews.unshift(newInterview);
    return newInterview;
  }

  async updateInterview(id: string, updates: Partial<BatchInterview>): Promise<BatchInterview> {
    const idx = this.interviews.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Interview not found');

    const updated = { ...this.interviews[idx], ...updates };

    if (updated.candidateSlots) {
      updated.totalSlots = updated.candidateSlots.length;
      updated.bookedSlots = updated.candidateSlots.filter((s) => s.studentId).length;
      updated.completedSlots = updated.candidateSlots.filter((s) => s.status === 'COMPLETED').length;

      const scoredSlots = updated.candidateSlots.filter((s) => typeof s.score === 'number');
      if (scoredSlots.length > 0) {
        const sum = scoredSlots.reduce((acc, s) => acc + (s.score || 0), 0);
        updated.avgScore = Math.round(sum / scoredSlots.length);
      }
    }

    this.interviews[idx] = updated;
    return updated;
  }

  async deleteInterview(id: string): Promise<boolean> {
    const initialLen = this.interviews.length;
    this.interviews = this.interviews.filter((i) => i.id !== id);
    return this.interviews.length < initialLen;
  }

  async updateCandidateSlot(
    interviewId: string,
    slotId: string,
    updates: Partial<InterviewCandidateSlot>
  ): Promise<BatchInterview> {
    const interview = this.interviews.find((i) => i.id === interviewId);
    if (!interview) throw new Error('Interview not found');

    const slotIdx = interview.candidateSlots.findIndex((s) => s.id === slotId);
    if (slotIdx === -1) throw new Error('Slot not found');

    interview.candidateSlots[slotIdx] = {
      ...interview.candidateSlots[slotIdx],
      ...updates,
    };

    return this.updateInterview(interviewId, { candidateSlots: [...interview.candidateSlots] });
  }

  async addSlotToInterview(
    interviewId: string,
    slot: Omit<InterviewCandidateSlot, 'id'>
  ): Promise<BatchInterview> {
    const interview = this.interviews.find((i) => i.id === interviewId);
    if (!interview) throw new Error('Interview not found');

    const newSlot: InterviewCandidateSlot = {
      ...slot,
      id: `slot_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    };

    interview.candidateSlots.push(newSlot);
    return this.updateInterview(interviewId, { candidateSlots: [...interview.candidateSlots] });
  }
}

export const interviewService = new InterviewService();
