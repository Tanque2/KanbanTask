import { getBoardForUser } from '../utils/board.js';

export async function getBoard(req, res) {
  const board = await getBoardForUser(req.userId);
  res.json(board);
}

export async function getSummary(req, res) {
  const { lists } = await getBoardForUser(req.userId);
  const allCards = lists.flatMap((l) => l.cards);

  const perList = lists.map((l) => ({ listId: l.id, title: l.title, count: l.cards.length }));

  const total = allCards.length;
  const completed = allCards.filter((c) => c.completed).length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  const upcoming = allCards
    .filter((c) => c.dueDate && !c.completed)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5)
    .map((c) => ({ id: c.id, title: c.title, dueDate: c.dueDate, priority: c.priority }));

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const createdThisWeek = allCards.filter((c) => new Date(c.createdAt) >= weekAgo).length;
  const completedThisWeek = allCards.filter((c) => c.completed && new Date(c.createdAt) >= weekAgo).length;

  res.json({
    totals: { lists: lists.length, cards: total, completed },
    progress,
    perList,
    upcoming,
    week: { created: createdThisWeek, completed: completedThisWeek },
  });
}
