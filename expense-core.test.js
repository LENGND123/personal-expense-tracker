import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeExpense, totalExpenses, totalForMonth, filterExpenses, monthlyTotals } from './expense-core.js';
const sample=[
 {id:'1',title:'Lunch',amount:120,date:'2026-12-02',category:'Food & dining'},
 {id:'2',title:'Bus',amount:30,date:'2026-12-03',category:'Transport'},
 {id:'3',title:'Book',amount:500,date:'2026-11-20',category:'Education'}
];
test('normalizes valid expenses and rounds paise',()=>{const x=normalizeExpense({title:'  Tea  ',amount:'12.345',date:'2026-12-20',category:'Other'});assert.equal(x.title,'Tea');assert.equal(x.amount,12.35);assert.ok(x.id);});
test('rejects empty descriptions and invalid amounts',()=>{assert.throws(()=>normalizeExpense({title:' ',amount:2,date:'2026-12-20'}));assert.throws(()=>normalizeExpense({title:'Tea',amount:0,date:'2026-12-20'}));});
test('calculates all-time and month totals',()=>{assert.equal(totalExpenses(sample),650);assert.equal(totalForMonth(sample,'2026-12'),150);});
test('filters by month and category and sorts newest first',()=>{assert.deepEqual(filterExpenses(sample,'2026-12','Transport').map(x=>x.id),['2']);assert.deepEqual(filterExpenses(sample).map(x=>x.id),['2','1','3']);});
test('returns twelve monthly totals for a year',()=>{const totals=monthlyTotals(sample,2026);assert.equal(totals.length,12);assert.equal(totals[10],500);assert.equal(totals[11],150);});
