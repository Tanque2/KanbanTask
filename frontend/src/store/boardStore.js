import { create } from 'zustand';
import { api } from '@/lib/api';

const renumber = (arr) => arr.map((it, i) => ({ ...it, position: i }));

export const useBoardStore = create((set, get) => ({
  lists: [],
  loading: false,
  error: null,

  async load() {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/board');
      set({ lists: data.lists, loading: false });
    } catch (err) {
      set({ loading: false, error: err });
    }
  },

  async addList(title) {
    const { data } = await api.post('/lists', { title });
    set({ lists: [...get().lists, { ...data.list, cards: data.list.cards ?? [] }] });
  },

  async renameList(listId, title) {
    set({ lists: get().lists.map((l) => (l.id === listId ? { ...l, title } : l)) });
    await api.patch(`/lists/${listId}`, { title });
  },

  async removeList(listId) {
    set({ lists: renumber(get().lists.filter((l) => l.id !== listId)) });
    await api.delete(`/lists/${listId}`);
  },

  async addCard(listId, payload) {
    const { data } = await api.post(`/lists/${listId}/cards`, payload);
    set({
      lists: get().lists.map((l) => (l.id === listId ? { ...l, cards: [...l.cards, data.card] } : l)),
    });
    return data.card;
  },

  async updateCard(cardId, payload) {
    const { data } = await api.patch(`/cards/${cardId}`, payload);
    set({
      lists: get().lists.map((l) => ({
        ...l,
        cards: l.cards.map((c) => (c.id === cardId ? data.card : c)),
      })),
    });
    return data.card;
  },

  async toggleCardCompleted(cardId, completed) {
    const apply = (value) =>
      set({
        lists: get().lists.map((l) => ({
          ...l,
          cards: l.cards.map((c) => (c.id === cardId ? { ...c, completed: value } : c)),
        })),
      });
    apply(completed);
    try {
      await api.patch(`/cards/${cardId}`, { completed });
    } catch (err) {
      apply(!completed);
      set({ error: err });
    }
  },

  async removeCard(cardId) {
    set({
      lists: get().lists.map((l) => ({ ...l, cards: renumber(l.cards.filter((c) => c.id !== cardId)) })),
    });
    await api.delete(`/cards/${cardId}`);
  },

  async moveCard(cardId, toListId, toIndex) {
    const lists = get().lists.map((l) => ({ ...l, cards: [...l.cards] }));
    let moved = null;
    for (const l of lists) {
      const idx = l.cards.findIndex((c) => c.id === cardId);
      if (idx !== -1) {
        [moved] = l.cards.splice(idx, 1);
        l.cards = renumber(l.cards);
        break;
      }
    }
    if (!moved) return;
    const dest = lists.find((l) => l.id === toListId);
    if (!dest) return;
    const clamped = Math.max(0, Math.min(toIndex, dest.cards.length));
    dest.cards.splice(clamped, 0, { ...moved, listId: toListId });
    dest.cards = renumber(dest.cards);
    set({ lists });

    try {
      await api.patch(`/cards/${cardId}/move`, { listId: toListId, position: clamped });
    } catch (err) {
      set({ error: err });
      await get().load();
    }
  },
}));
