import { useState } from 'react'
import { money } from '../App.jsx'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog.jsx'
import CategoryIcon from './CategoryIcon.jsx'

function BudgetRow({ category, spent, limit, color, onEdit, disabled, categories, styles }) {
  const ratio = limit ? Math.min(100, Math.round(spent / limit * 100)) : 0
  return <div className="flex items-start gap-3 border-t py-3"><CategoryIcon category={category} categories={categories} styles={styles} /><div className="min-w-0 flex-1"><h3 className="break-words font-semibold">{category}</h3><p className="break-words text-sm">{money(spent)} / {limit ? money(limit) : 'не задан'}</p><div role="meter" aria-label={`Бюджет: ${category}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={ratio} className="my-2 h-2 overflow-hidden rounded-full bg-gray-200"><div className="h-full" style={{ width: `${ratio}%`, backgroundColor: limit && spent > limit ? '#b3261e' : color }} /></div><p className="text-sm">{!limit ? 'Остаток: —' : spent > limit ? `Перерасход: ${money(spent - limit)}` : `Осталось: ${money(limit - spent)}`}</p></div><Button type="button" variant="outline" className="min-h-12 min-w-12" aria-label={`Изменить лимит: ${category}`} disabled={disabled} onClick={() => onEdit(category)}>✎</Button></div>
}

export default function BudgetSection({ data, month, onSave, disabled }) {
  const [editing, setEditing] = useState('')
  const [editingMonth, setEditingMonth] = useState('')
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(false)
  const current = data.expenses.filter((expense) => expense.date.startsWith(month) && (expense.currency ?? 'KZT') === 'KZT')
  const dollars = data.expenses.filter((expense) => expense.date.startsWith(month) && expense.currency === 'USD').reduce((sum, expense) => sum + expense.amount, 0)
  const budgets = data.budgets.filter((budget) => budget.month === month)
  const spent = current.reduce((sum, expense) => sum + expense.amount, 0)
  const total = budgets.reduce((sum, budget) => sum + budget.amount, 0)
  const visible = expanded ? data.categories : data.categories.slice(0, 3)
  const colors = ['#1967d2', '#137333', '#a85b00', '#8430ce', '#00757d']

  function edit(category) {
    setEditing(category); setEditingMonth(month); setValue(String(budgets.find((budget) => budget.category === category)?.amount ?? '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')); setError('')
  }
  function changeLimit(event) {
    const input = event.target
    const before = input.value.slice(0, input.selectionStart).replace(/\s/g, '').length
    const formatted = input.value.replace(/\s/g, '').replace(/^(\d+)/, (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' '))
    setValue(formatted)
    let position = 0; let count = 0
    while (position < formatted.length && count < before) { if (!/\s/.test(formatted[position])) count += 1; position += 1 }
    requestAnimationFrame(() => input.setSelectionRange(position, position))
  }
  function save(event, remove = false) {
    event.preventDefault()
    const now = new Date()
    const actualMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    if (editingMonth !== actualMonth) { setError('Начался новый месяц. Откройте лимит заново.'); return }
    const raw = value.trim().replace(/\s/g, '')
    const amount = /^\d+$/.test(raw) ? Number(raw) : NaN
    if (!remove && (!Number.isSafeInteger(amount) || amount <= 0)) { setError('Введите положительный лимит в целых тенге.'); document.getElementById('budget-limit').focus(); return }
    const remaining = data.budgets.filter((budget) => !(budget.month === month && budget.category === editing))
    const monthSum = remaining.filter((budget) => budget.month === month).reduce((sum, budget) => sum + budget.amount, 0)
    if (!remove && !Number.isSafeInteger(monthSum + amount)) { setError('Общий бюджет слишком велик.'); return }
    if (!onSave(remove ? remaining : [...remaining, { month, category: editing, amount }])) { setError('Не удалось сохранить лимит.'); return }
    setEditing('')
  }
  return <Card><CardContent><section><h2 className="text-xl font-bold">Бюджет месяца</h2><p className="mt-1 text-sm text-on-surface-variant">{month}</p><p className="mt-3 break-words text-[32px] font-bold">{money(spent)}</p><p>Бюджет: {total ? money(total) : 'Не задан'}</p><p>{!total ? 'Остаток: —' : spent > total ? `Перерасход: ${money(spent - total)}` : `Осталось: ${money(total - spent)}`}</p>{budgets.length > 0 && budgets.length < data.categories.length && <p className="text-sm">Есть категории без лимита</p>}<p className="mt-2 text-sm">{money(dollars, 'USD')} · не входит в бюджет</p><h3 className="mt-6 mb-2 font-semibold">По категориям</h3>
    {visible.map((category) => <BudgetRow key={category} category={category} categories={data.categories} styles={data.categoryStyles} color={(Array.isArray(data.categoryStyles) ? data.categoryStyles : []).find((style) => style?.category === category && /^#[0-9a-f]{6}$/i.test(style.color))?.color ?? colors[data.categories.indexOf(category) % colors.length]} spent={current.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amount, 0)} limit={budgets.find((budget) => budget.category === category)?.amount} onEdit={edit} disabled={disabled} />)}
    {data.categories.length > 3 && <Button variant="outline" className="min-h-12" onClick={() => setExpanded(!expanded)}>{expanded ? 'Свернуть' : `Ещё ${data.categories.length - 3}${data.categories.slice(3).some((category) => { const limit = budgets.find((budget) => budget.category === category)?.amount; return limit && current.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amount, 0) > limit }) ? ' · есть перерасход' : ''}`}</Button>}
    <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing('') }}><DialogContent><DialogTitle>Лимит: {editing}</DialogTitle><DialogDescription>Лимит действует на текущий месяц.</DialogDescription><form onSubmit={save} className="grid gap-4" noValidate><Label htmlFor="budget-limit">Лимит в тенге</Label><Input id="budget-limit" className="min-h-12" inputMode="numeric" value={value} onChange={changeLimit} /><p role="alert" className="text-red-700">{error}</p><div className="flex flex-wrap gap-2"><Button type="submit" className="min-h-12 bg-[#7c203a] text-white">Сохранить</Button><Button type="button" variant="outline" className="min-h-12" onClick={(event) => save(event, true)}>Убрать лимит</Button><Button type="button" variant="outline" className="min-h-12" onClick={() => setEditing('')}>Отмена</Button></div></form></DialogContent></Dialog>
  </section></CardContent></Card>
}
