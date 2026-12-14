import { create } from 'zustand';
import {
  LiveClassRoom,
  LiveChatMessage,
  LivePoll,
  LiveHandRaise,
  LiveWhiteboardStroke,
  LiveParticipant,
  User,
} from '@/types';

const INITIAL_LIVE_CLASSES: LiveClassRoom[] = [];

interface LiveClassState {
  classes: LiveClassRoom[];
  activeRoomId: string | null;

  // Selectors
  getActiveRoom: () => LiveClassRoom | undefined;
  getLiveClasses: () => LiveClassRoom[];
  getScheduledClasses: () => LiveClassRoom[];
  getEndedClasses: () => LiveClassRoom[];
  getClassById: (id: string) => LiveClassRoom | undefined;

  // Actions
  setActiveRoomId: (id: string | null) => void;
  startLiveClass: (newClass: Partial<LiveClassRoom>) => LiveClassRoom;
  endLiveClass: (classId: string) => void;
  joinLiveClass: (classId: string, user: User) => void;
  leaveLiveClass: (classId: string, userId: string) => void;
  updateLiveCode: (classId: string, code: string, language?: string) => void;
  updateInstructorOutput: (classId: string, output: string) => void;
  sendChatMessage: (classId: string, message: { text: string; sender: User; isPinned?: boolean }) => void;
  createPoll: (classId: string, poll: { question: string; options: string[]; correctOptionIndex?: number }) => void;
  votePoll: (classId: string, pollId: string, optionId: string, userId: string) => void;
  closePoll: (classId: string, pollId: string) => void;
  raiseHand: (classId: string, user: User) => void;
  lowerHand: (classId: string, studentId: string) => void;
  grantSpeaking: (classId: string, studentId: string) => void;
  addWhiteboardStroke: (classId: string, stroke: LiveWhiteboardStroke) => void;
  clearWhiteboard: (classId: string) => void;
  updateNotes: (classId: string, notes: string) => void;
  toggleParticipantMedia: (classId: string, userId: string, type: 'cam' | 'mic') => void;
}

export const useLiveClassStore = create<LiveClassState>((set, get) => ({
  classes: INITIAL_LIVE_CLASSES,
  activeRoomId: null,

  getActiveRoom: () => {
    const { classes, activeRoomId } = get();
    return classes.find((c) => c.id === activeRoomId) || classes.find((c) => c.status === 'LIVE');
  },

  getLiveClasses: () => {
    return get().classes.filter((c) => c.status === 'LIVE');
  },

  getScheduledClasses: () => {
    return get().classes.filter((c) => c.status === 'SCHEDULED');
  },

  getEndedClasses: () => {
    return get().classes.filter((c) => c.status === 'ENDED');
  },

  getClassById: (id: string) => {
    return get().classes.find((c) => c.id === id);
  },

  setActiveRoomId: (id) => set({ activeRoomId: id }),

  startLiveClass: (newClassData) => {
    const id = newClassData.id || `live_cls_${Date.now()}`;
    const newClass: LiveClassRoom = {
      id,
      batchId: newClassData.batchId || '',
      batchName: newClassData.batchName || '',
      title: newClassData.title || 'Live Class',
      topic: newClassData.topic || '',
      description: newClassData.description || '',
      instructorId: newClassData.instructorId || '',
      instructorName: newClassData.instructorName || '',
      instructorAvatar: newClassData.instructorAvatar || '',
      status: 'LIVE',
      startedAt: new Date().toISOString(),
      scheduledDate: new Date().toISOString().split('T')[0],
      scheduledTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: newClassData.durationMinutes || 60,
      tags: newClassData.tags || [],
      code: newClassData.code || '',
      language: newClassData.language || 'typescript',
      instructorOutput: '',
      notes: newClassData.notes || '',
      chatMessages: [],
      polls: [],
      raisedHands: [],
      whiteboardStrokes: [],
      participants: newClassData.instructorId
        ? [
            {
              id: newClassData.instructorId,
              name: newClassData.instructorName || 'Instructor',
              avatar: newClassData.instructorAvatar || '',
              role: 'INSTRUCTOR',
              isSpeaking: true,
              micOn: true,
              camOn: true,
              joinedAt: 'Just now',
            },
          ]
        : [],
    };

    set((state) => {
      const existingIndex = state.classes.findIndex((c) => c.id === id);
      if (existingIndex >= 0) {
        const updated = [...state.classes];
        updated[existingIndex] = {
          ...updated[existingIndex],
          ...newClass,
          status: 'LIVE',
          startedAt: new Date().toISOString(),
        };
        return { classes: updated, activeRoomId: id };
      }
      return { classes: [newClass, ...state.classes], activeRoomId: id };
    });

    return newClass;
  },

  endLiveClass: (classId: string) => {
    set((state) => ({
      classes: state.classes.map((c) =>
        c.id === classId
          ? {
              ...c,
              status: 'ENDED',
            }
          : c
      ),
    }));
  },

  joinLiveClass: (classId: string, user: User) => {
    set((state) => ({
      classes: state.classes.map((c) => {
        if (c.id !== classId) return c;
        const exists = c.participants.some((p) => p.id === user.id);
        if (exists) return c;
        const newParticipant: LiveParticipant = {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
          micOn: user.role === 'INSTRUCTOR',
          camOn: true,
          handRaised: false,
          joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        return {
          ...c,
          participants: [...c.participants, newParticipant],
        };
      }),
    }));
  },

  leaveLiveClass: (classId: string, userId: string) => {
    set((state) => ({
      classes: state.classes.map((c) => {
        if (c.id !== classId) return c;
        return {
          ...c,
          participants: c.participants.filter((p) => p.id !== userId),
          raisedHands: c.raisedHands.filter((h) => h.studentId !== userId),
        };
      }),
    }));
  },

  updateLiveCode: (classId: string, code: string, language?: string) => {
    set((state) => ({
      classes: state.classes.map((c) =>
        c.id === classId ? { ...c, code, ...(language ? { language } : {}) } : c
      ),
    }));
  },

  updateInstructorOutput: (classId: string, instructorOutput: string) => {
    set((state) => ({
      classes: state.classes.map((c) => (c.id === classId ? { ...c, instructorOutput } : c)),
    }));
  },

  sendChatMessage: (classId, { text, sender, isPinned }) => {
    const newMsg: LiveChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      senderId: sender.id,
      senderName: sender.name,
      senderRole: sender.role,
      senderAvatar: sender.avatar,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isInstructor: sender.role === 'INSTRUCTOR',
      isPinned: isPinned || false,
    };

    set((state) => ({
      classes: state.classes.map((c) =>
        c.id === classId ? { ...c, chatMessages: [...c.chatMessages, newMsg] } : c
      ),
    }));
  },

  createPoll: (classId, { question, options, correctOptionIndex }) => {
    const newPoll: LivePoll = {
      id: `poll_${Date.now()}`,
      question,
      options: options.map((opt, idx) => ({
        id: `opt_${idx + 1}`,
        text: opt,
        votes: 0,
      })),
      status: 'ACTIVE',
      totalVotes: 0,
      correctOptionId: correctOptionIndex !== undefined ? `opt_${correctOptionIndex + 1}` : undefined,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    set((state) => ({
      classes: state.classes.map((c) =>
        c.id === classId ? { ...c, polls: [newPoll, ...c.polls] } : c
      ),
    }));
  },

  votePoll: (classId, pollId, optionId, _userId) => {
    set((state) => ({
      classes: state.classes.map((c) => {
        if (c.id !== classId) return c;
        return {
          ...c,
          polls: c.polls.map((p) => {
            if (p.id !== pollId) return p;
            return {
              ...p,
              totalVotes: p.totalVotes + 1,
              userVotedOptionId: optionId,
              options: p.options.map((opt) =>
                opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
              ),
            };
          }),
        };
      }),
    }));
  },

  closePoll: (classId, pollId) => {
    set((state) => ({
      classes: state.classes.map((c) => {
        if (c.id !== classId) return c;
        return {
          ...c,
          polls: c.polls.map((p) => (p.id === pollId ? { ...p, status: 'CLOSED' } : p)),
        };
      }),
    }));
  },

  raiseHand: (classId, user) => {
    set((state) => ({
      classes: state.classes.map((c) => {
        if (c.id !== classId) return c;
        const already = c.raisedHands.some((h) => h.studentId === user.id && h.status !== 'RESOLVED');
        if (already) return c;
        const newHand: LiveHandRaise = {
          id: `hr_${Date.now()}`,
          studentId: user.id,
          studentName: user.name,
          studentAvatar: user.avatar,
          raisedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'WAITING',
        };
        return {
          ...c,
          raisedHands: [...c.raisedHands, newHand],
          participants: c.participants.map((p) => (p.id === user.id ? { ...p, handRaised: true } : p)),
        };
      }),
    }));
  },

  lowerHand: (classId, studentId) => {
    set((state) => ({
      classes: state.classes.map((c) => {
        if (c.id !== classId) return c;
        return {
          ...c,
          raisedHands: c.raisedHands.filter((h) => h.studentId !== studentId),
          participants: c.participants.map((p) =>
            p.id === studentId ? { ...p, handRaised: false, isSpeaking: false } : p
          ),
        };
      }),
    }));
  },

  grantSpeaking: (classId, studentId) => {
    set((state) => ({
      classes: state.classes.map((c) => {
        if (c.id !== classId) return c;
        return {
          ...c,
          raisedHands: c.raisedHands.map((h) =>
            h.studentId === studentId ? { ...h, status: 'SPEAKING' } : h
          ),
          participants: c.participants.map((p) =>
            p.id === studentId ? { ...p, micOn: true, isSpeaking: true } : p
          ),
        };
      }),
    }));
  },

  addWhiteboardStroke: (classId, stroke) => {
    set((state) => ({
      classes: state.classes.map((c) =>
        c.id === classId ? { ...c, whiteboardStrokes: [...c.whiteboardStrokes, stroke] } : c
      ),
    }));
  },

  clearWhiteboard: (classId) => {
    set((state) => ({
      classes: state.classes.map((c) => (c.id === classId ? { ...c, whiteboardStrokes: [] } : c)),
    }));
  },

  updateNotes: (classId, notes) => {
    set((state) => ({
      classes: state.classes.map((c) => (c.id === classId ? { ...c, notes } : c)),
    }));
  },

  toggleParticipantMedia: (classId, userId, type) => {
    set((state) => ({
      classes: state.classes.map((c) => {
        if (c.id !== classId) return c;
        return {
          ...c,
          participants: c.participants.map((p) => {
            if (p.id !== userId) return p;
            if (type === 'cam') return { ...p, camOn: !p.camOn };
            if (type === 'mic') return { ...p, micOn: !p.micOn, isSpeaking: !p.micOn };
            return p;
          }),
        };
      }),
    }));
  },
}));
