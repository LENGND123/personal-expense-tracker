import { CATEGORIES, CATEGORY_META, normalizeExpense, totalExpenses, totalForMonth, filterExpenses, monthlyTotals } from './expense-core.js';

const $ = (selector) => document.querySelector(selector);
const money = (value) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(value || 0);
const today = new Date();
const monthKey = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
const storageKey = 'pocket-expenses-v1';
let expenses = loadExpenses();
let selectedChartMonth = null;

function loadExpenses(){
  try { const saved = JSON.parse(localStorage.getItem(storageKey) || '[]'); return Array.isArray(saved) ? saved.filter(x => x && x.id && x.date && Number.isFinite(Number(x.amount))) : []; }
  catch { return []; }
}
function persist(){ localStorage.setItem(storageKey, JSON.stringify(expenses)); }
function escapeHTML(value){ return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function renderSummary(){
  const current = totalForMonth(expenses, monthKey(today));
  $('#totalSpent').textContent = money(totalExpenses(expenses));
  $('#monthSpent').textContent = money(current);
  $('#expenseCount').textContent = expenses.length.toLocaleString('en-IN');
  $('#totalCaption').textContent = `${expenses.length} expense${expenses.length===1?'':'s'} recorded so far`;
  $('#monthCaption').textContent = today.toLocaleDateString('en-IN',{month:'long',year:'numeric'});
}
function renderFilters(){
  const select = $('#monthFilter'), previous = select.value;
  const months = [...new Set(expenses.map(x=>x.date.slice(0,7)))].sort().reverse();
  select.innerHTML = '<option value="all">All months</option>' + months.map(m=>`<option value="${m}">${new Date(`${m}-02T00:00:00`).toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</option>`).join('');
  select.value = months.includes(previous) ? previous : 'all';
  $('#categoryFilter').value = $('#categoryFilter').value || 'all';
}
function renderTransactions(){
  const shown = filterExpenses(expenses,$('#monthFilter').value,$('#categoryFilter').value);
  $('#expenseList').innerHTML = shown.map(item=>{
    const meta = CATEGORY_META[item.category] || CATEGORY_META.Other;
    return `<tr><td><div class="expense-name"><span class="expense-icon">${meta.icon}</span><span>${escapeHTML(item.title)}</span></div></td><td><span class="category-pill">${escapeHTML(item.category)}</span></td><td>${new Date(`${item.date}T00:00:00`).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td><td class="amount">${money(item.amount)}</td><td><button class="delete-button" type="button" data-delete="${escapeHTML(item.id)}" aria-label="Delete ${escapeHTML(item.title)}" title="Delete expense">×</button></td></tr>`;
  }).join('');
  const empty = shown.length===0;
  $('#emptyState').classList.toggle('show',empty);
  $('#visibleCount').textContent = `Showing ${shown.length} transaction${shown.length===1?'':'s'}`;
  $('#transactionSubtitle').textContent = $('#monthFilter').value==='all' && $('#categoryFilter').value==='all' ? 'All your expenses in one place.' : 'Filtered view of your expenses.';
}
function renderChart(){
  const year = Number($('#chartYear').value);
  const totals = monthlyTotals(expenses,year), max = Math.max(...totals,0);
  const ceiling = Math.max(100,Math.ceil(max/500)*500);
  $('#yearTotal').textContent = money(totalExpenses(expenses.filter(x=>x.date.startsWith(`${year}-`))));
  $('#axisTop').textContent = Math.round(ceiling).toLocaleString('en-IN');
  $('#axisMid').textContent = Math.round(ceiling/2).toLocaleString('en-IN');
  $('#monthlyChart').innerHTML = totals.map((amount,i)=>{
    const key = `${year}-${String(i+1).padStart(2,'0')}`;
    const height = amount ? Math.max(4,amount/ceiling*100) : 2;
    const isCurrent = key===monthKey(today), selected = selectedChartMonth===key;
    return `<div class="bar-column ${isCurrent?'current':''}"><div class="bar ${selected?'selected':''}" style="height:${height}%" title="${new Date(year,i,1).toLocaleDateString('en-IN',{month:'long'})}: ${money(amount)}" data-chart-month="${key}" role="button" tabindex="0" aria-label="Filter ${new Date(year,i,1).toLocaleDateString('en-IN',{month:'long'})}, ${money(amount)}"></div><span class="bar-label">${new Date(year,i,1).toLocaleDateString('en-IN',{month:'short'}).slice(0,1)}</span></div>`;
  }).join('');
  $('#chartHint').textContent = selectedChartMonth ? 'Click the selected month again to clear filter' : 'Select a bar to filter transactions';
}
function render(){ renderSummary(); renderFilters(); renderTransactions(); renderChart(); }

$('#todayLabel').textContent = today.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
$('#expenseDate').value = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
const years = [...new Set([today.getFullYear(),...expenses.map(x=>Number(x.date.slice(0,4)))])].sort((a,b)=>b-a);
$('#chartYear').innerHTML = years.map(y=>`<option value="${y}">${y}</option>`).join('');

$('#expenseForm').addEventListener('submit',event=>{
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  try {
    const expense = normalizeExpense({title:form.get('title'),amount:form.get('amount'),date:form.get('date'),category:form.get('category')});
    expenses.push(expense); persist();
    $('#formMessage').textContent = 'Expense added successfully.';
    event.currentTarget.reset();
    $('#expenseDate').value = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
    const year = String(today.getFullYear());
    if (![...$('#chartYear').options].some(o=>o.value===year)) $('#chartYear').add(new Option(year,year));
    $('#chartYear').value = year; selectedChartMonth = null; $('#monthFilter').value='all'; $('#categoryFilter').value='all'; render(); $('#expenseTitle').focus();
  } catch(error){ $('#formMessage').textContent = error.message; }
});
$('#expenseList').addEventListener('click',event=>{
  const button = event.target.closest('[data-delete]'); if(!button) return;
  const item = expenses.find(x=>String(x.id)===button.dataset.delete); if(!item) return;
  if(!confirm(`Delete “${item.title}”?`)) return;
  expenses = expenses.filter(x=>String(x.id)!==button.dataset.delete); persist();
  if(!expenses.some(x=>x.date.startsWith(`${$('#chartYear').value}-`)) && $('#chartYear').value!==String(today.getFullYear())) $('#chartYear').value=String(today.getFullYear());
  render();
});
$('#monthFilter').addEventListener('change',()=>{selectedChartMonth=null;renderTransactions();renderChart();});
$('#categoryFilter').addEventListener('change',renderTransactions);
$('#chartYear').addEventListener('change',()=>{selectedChartMonth=null;renderChart();});
$('#monthlyChart').addEventListener('click',event=>{const bar=event.target.closest('[data-chart-month]');if(!bar)return;selectedChartMonth=selectedChartMonth===bar.dataset.chartMonth?null:bar.dataset.chartMonth;$('#monthFilter').value=selectedChartMonth||'all';renderTransactions();renderChart();});
$('#monthlyChart').addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){const bar=event.target.closest('[data-chart-month]');if(bar){event.preventDefault();bar.click();}}});
render();
