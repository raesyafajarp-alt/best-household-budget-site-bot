// store.js — simpan dan hitung data anggaran di localStorage.
// Kunci 'dompetkeluarga-v1'. Semua total dihitung dari transaksi, jadi angka
// di setiap halaman selalu konsisten.

import { CATEGORIES, FAMILY, GOALS_SEED, seedTransactions } from './data.js';

const KEY = 'dompetkeluarga-v1';

function freshState() {
  return {
    transactions: seedTransactions(),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS_SEED.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  const state = freshState();
  saveState(state);
  return state;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export function monthTransactions(state, monthKey) {
  return state.transactions.filter((t) => t.date.startsWith(monthKey));
}

export function monthSummary(state, monthKey) {
  const txs = monthTransactions(state, monthKey);
  let income = 0;
  let expense = 0;
  const byCategory = {};
  for (const c of CATEGORIES) byCategory[c.id] = 0;
  for (const t of txs) {
    if (t.type === 'income') income += t.amount;
    else {
      expense += t.amount;
      if (t.category && byCategory[t.category] !== undefined) byCategory[t.category] += t.amount;
    }
  }
  return { income, expense, remaining: income - expense, byCategory, count: txs.length };
}

export function currentSummary(state) {
  return monthSummary(state, FAMILY.monthKey);
}

export function sixMonthSeries(state) {
  const keys = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', FAMILY.monthKey];
  return keys.map((key) => ({ key, ...monthSummary(state, key) }));
}

export function addTransaction(state, { date, type, category, note, amount }) {
  const id = `u${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const tx = { id, date, type, category: type === 'income' ? null : category, note: note.trim(), amount: Math.round(amount) };
  state.transactions.push(tx);
  saveState(state);
  return tx;
}

export function updateTransaction(state, id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return null;
  Object.assign(tx, patch);
  if (tx.type === 'income') tx.category = null;
  saveState(state);
  return tx;
}

export function deleteTransaction(state, id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i === -1) return false;
  state.transactions.splice(i, 1);
  saveState(state);
  return true;
}

export function setBudget(state, categoryId, limit) {
  state.budgets[categoryId] = Math.max(0, Math.round(limit));
  saveState(state);
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  goal.saved = Math.min(goal.target, goal.saved + Math.round(amount));
  saveState(state);
  return goal;
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
