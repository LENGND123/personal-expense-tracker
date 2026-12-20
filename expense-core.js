export const CATEGORIES = ['Food & dining','Transport','Shopping','Bills & utilities','Entertainment','Health','Education','Other'];
export const CATEGORY_META = {
  'Food & dining': {icon:'🍜', tone:'food'}, Transport:{icon:'🚕',tone:'transport'}, Shopping:{icon:'🛍️',tone:'shopping'},
  'Bills & utilities':{icon:'💡',tone:'bills'}, Entertainment:{icon:'🎬',tone:'fun'}, Health:{icon:'💊',tone:'health'}, Education:{icon:'📚',tone:'education'}, Other:{icon:'✦',tone:'other'}
};
export function normalizeExpense(input) {
  const title = String(input.title ?? '').trim();
  const amount = Number(input.amount);
  const date = String(input.date ?? '');
  const category = CATEGORIES.includes(input.category) ? input.category : 'Other';
  if (!title) throw new Error('Please enter a description.');
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) throw new Error('Enter an amount greater than ₹0.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`))) throw new Error('Choose a valid date.');
  return { id: input.id || (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`), title, amount: Math.round(amount * 100) / 100, date, category };
}
export function totalExpenses(expenses) { return expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0); }
export function totalForMonth(expenses, monthKey) { return totalExpenses(expenses.filter(item => item.date?.slice(0,7) === monthKey)); }
export function filterExpenses(expenses, month='all', category='all') {
  return expenses.filter(item => (month === 'all' || item.date?.slice(0,7) === month) && (category === 'all' || item.category === category)).sort((a,b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}
export function monthlyTotals(expenses, year) {
  return Array.from({length:12}, (_,i) => totalForMonth(expenses, `${year}-${String(i+1).padStart(2,'0')}`));
}
