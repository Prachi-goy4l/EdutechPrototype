import { create } from 'zustand';
import type { User as SupabaseAuthUser } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { User, UserRole } from '@/types';

export const ALL_DEMO_ACCOUNTS: User[] = [];
export const MOCK_USERS: Record<string, User> = {};

let authListenerAttached = false;

async function fetchProfileForAuthUser(authUser: SupabaseAuthUser): Promise<User> {
  const email = (authUser.email || '').toLowerCase();
  const fallbackName =
    (typeof authUser.user_metadata?.full_name === 'string' && authUser.user_metadata.full_name.trim()) ||
    email.split('@')[0] ||
    'User';
  const fallbackAvatar =
    (typeof authUser.user_metadata?.avatar_url === 'string' && authUser.user_metadata.avatar_url) ||
    '';

  if (supabase) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('auth_user_id', authUser.id)
      .maybeSingle();

    if (profile) {
      return {
        id: profile.id,
        name: profile.name || fallbackName,
        email: profile.email || email,
        role: (profile.role as UserRole) || 'STUDENT',
        avatar: profile.avatar || fallbackAvatar,
        universityId: profile.university_id ?? undefined,
        universityName: profile.university_name ?? undefined,
        collegeId: profile.college_id ?? undefined,
        collegeName: profile.college_name ?? undefined,
        collegeCode: profile.college_code ?? undefined,
        departmentId: profile.department_id ?? undefined,
        departmentName: profile.department_name ?? undefined,
        status: profile.status || 'ACTIVE',
        joinedDate: profile.joined_date || new Date().toISOString().split('T')[0],
        phone: profile.phone ?? undefined,
        bio: profile.bio ?? undefined,
      };
    }
  }

  return {
    id: authUser.id,
    name: fallbackName,
    email,
    role: 'STUDENT',
    avatar: fallbackAvatar,
    status: 'ACTIVE',
    joinedDate: new Date().toISOString().split('T')[0],
  };
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAuthReady: boolean;
  token: string | null;
  notificationMessage: string | null;
  initAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ user: User | null; needsEmailConfirmation: boolean }>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  clearNotification: () => void;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isAuthReady: false,
  token: null,
  notificationMessage: null,

  initAuth: async () => {
    if (!isSupabaseConfigured || !supabase) {
      set({ user: null, isAuthenticated: false, token: null, isAuthReady: true });
      return;
    }

    try {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        const profile = await fetchProfileForAuthUser(data.session.user);
        set({
          user: profile,
          isAuthenticated: true,
          token: data.session.access_token,
          isAuthReady: true,
        });
      } else {
        set({ user: null, isAuthenticated: false, token: null, isAuthReady: true });
      }
    } catch {
      set({ user: null, isAuthenticated: false, token: null, isAuthReady: true });
    }

    if (!authListenerAttached) {
      authListenerAttached = true;
      supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          const profile = await fetchProfileForAuthUser(session.user);
          set({
            user: profile,
            isAuthenticated: true,
            token: session.access_token,
            isAuthReady: true,
          });
        } else {
          set({
            user: null,
            isAuthenticated: false,
            token: null,
            isAuthReady: true,
          });
        }
      });
    }
  },

  login: async (email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw new Error(error.message);
    }
    if (!data.user || !data.session) {
      throw new Error('Unable to establish an authenticated session.');
    }

    const profile = await fetchProfileForAuthUser(data.user);
    set({
      user: profile,
      isAuthenticated: true,
      token: data.session.access_token,
      isAuthReady: true,
      notificationMessage: `Signed in as ${profile.name}`,
    });
    return profile;
  },

  signUp: async (name: string, email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
        },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data.session && data.user) {
      const profile = await fetchProfileForAuthUser(data.user);
      set({
        user: profile,
        isAuthenticated: true,
        token: data.session.access_token,
        isAuthReady: true,
        notificationMessage: `Welcome, ${profile.name}`,
      });
      return { user: profile, needsEmailConfirmation: false };
    }

    return { user: null, needsEmailConfirmation: true };
  },

  loginWithGoogle: async () => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      throw new Error(error.message);
    }
  },

  resetPassword: async (email: string) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      throw new Error(error.message);
    }
  },

  updatePassword: async (newPassword: string) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(error.message);
    }
  },

  logout: async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }
    set({ user: null, isAuthenticated: false, token: null, notificationMessage: null });
  },

  clearNotification: () => set({ notificationMessage: null }),

  updateUserProfile: async (updates: Partial<User>) => {
    const current = get().user;
    if (!current) return;

    if (supabase) {
      await supabase
        .from('profiles')
        .update({
          ...(updates.name !== undefined ? { name: updates.name } : {}),
          ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
          ...(updates.bio !== undefined ? { bio: updates.bio } : {}),
          ...(updates.avatar !== undefined ? { avatar: updates.avatar } : {}),
        })
        .eq('id', current.id);
    }

    set({
      user: { ...current, ...updates },
      notificationMessage: 'Profile settings saved',
    });
  },
}));
