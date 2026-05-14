import { create } from 'zustand';
import { api } from '@/lib/api';

export const useAuthStore = create((set) => ({
  user: null,
  loading: true,

  async init() {
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user });
    } catch {
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  },

  async register(email, password) {
    const { data } = await api.post('/auth/register', { email, password });
    set({ user: data.user });
  },

  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    set({ user: data.user });
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      set({ user: null });
    }
  },
}));
