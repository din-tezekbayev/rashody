import { useState } from 'react'
import { money } from '../App.jsx'
import ExpenseRow from './ExpenseRow.jsx'
import ExpenseDialog from './ExpenseDialog.jsx'
import CategoryDialog from './CategoryDialog.jsx'
import CategoryIcon from './CategoryIcon.jsx'
import { Button } from './ui/button.jsx'
import { Badge } from './ui/badge.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function HistorySection({ data, onAdd, onCreateCategory, disabled }) {
  const [category, setCategory] = useState('')
  const [period, setPeriod] = useState({ from: '', to: '', label: 'Все даты' })
  const [periodOpen, setPeriodOpen] = useState(false)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [error, setError] = useState('')
  const [hiddenNotice, setHiddenNotice] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const filtered = data.expenses.filter((expense) => (!category || expense.category === category) && (!period.from || expense.date >= period.from) && (!period.to || expense.date <= period.to)).map((expense, index) => ({ expense, index })).sort((a, b) => b.expense.date.localeCompare(a.expense.date) || a.index - b.index)
  const kzt = filtered.filter(({ expense }) => (expense.currency ?? 'KZT') === 'KZT').reduce((sum, { expense }) => sum + expense.amount, 0)
  const usd = filtered.filter(({ expense }) => expense.currency === 'USD').reduce((sum, { expense }) => sum + expense.amount, 0)

  function quickPeriod(days, label) {
    if (!days) { setPeriod({ from: '', to: '', label }); setPeriodOpen(false); return }
    const end = new Date(); const start = new Date(end); start.setDate(start.getDate() - days + 1)
    setPeriod({ from: localDate(start), to: localDate(end), label }); setPeriodOpen(false)
  }
  function applyPeriod(event) {
    event.preventDefault()
    if (from && to && from > to) { setError('Дата начала должна быть не позже даты окончания.'); document.getElementById('period-from').focus(); return }
    setPeriod({ from, to, label: from || to ? `${from || '…'} — ${to || '…'}` : 'Все даты' }); setError(''); setPeriodOpen(false)
  }
  function add(expense) {
    if (!onAdd(expense)) return false
    setSavedNotice(true)
    setHiddenNotice(Boolean((category && category !== expense.category) || (period.from && expense.date < period.from) || (period.to && expense.date > period.to)))
    return true
  }
  return <Card><CardContent><section><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Список трат</h2><div className="flex flex-wrap items-center gap-2"><Dialog open={periodOpen} onOpenChange={(open) => { setPeriodOpen(open); if (open) { setFrom(period.from); setTo(period.to); setError('') } }}><DialogTrigger asChild><Button variant="outline" className="min-h-12">{period.label}</Button></DialogTrigger><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogTitle>Выбрать период</DialogTitle><DialogDescription>Выберите готовый период или укажите даты.</DialogDescription><div className="flex flex-wrap gap-2">{[[1, 'Сегодня'], [7, '7 дней'], [14, '14 дней'], [30, '30 дней'], [0, 'Все даты']].map(([days, label]) => <Button key={label} type="button" variant="outline" className="min-h-12" onClick={() => quickPeriod(days, label)}>{label}</Button>)}</div><form onSubmit={applyPeriod} className="grid gap-3" noValidate><Label htmlFor="period-from">С</Label><Input id="period-from" type="date" className="min-h-12" value={from} onChange={(event) => setFrom(event.target.value)} /><Label htmlFor="period-to">По</Label><Input id="period-to" type="date" className="min-h-12" value={to} onChange={(event) => setTo(event.target.value)} /><p role="alert" className="text-red-700">{error}</p><div className="flex gap-2"><Button type="submit" className="min-h-12 bg-[#7c203a] text-white">Применить</Button><Button type="button" variant="outline" className="min-h-12" onClick={() => setPeriodOpen(false)}>Отмена</Button></div></form></DialogContent></Dialog>{(period.from || period.to) && <Button variant="outline" className="min-h-12 min-w-12" aria-label="Сбросить даты" onClick={() => setPeriod({ from: '', to: '', label: 'Все даты' })}>×</Button>}<ExpenseDialog selectedCategory={category} categories={data.categories} styles={data.categoryStyles} onAdd={add} onCreateCategory={onCreateCategory} disabled={disabled} /></div></div>
    <div className="mt-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Фильтр по категории">{['', ...data.categories].map((item) => <Button key={item || 'all'} type="button" variant="outline" className="min-h-12" aria-pressed={category === item} onClick={() => setCategory(item)}>{item && <CategoryIcon category={item} categories={data.categories} styles={data.categoryStyles} />}{item || 'Все'}{category === item && <Badge className="bg-[#7c203a] text-white">✓</Badge>}</Button>)}<CategoryDialog categories={data.categories} onCreate={onCreateCategory} disabled={disabled} onSelect={setCategory} /></div>
    {(category || period.from || period.to) && <p className="mt-2">Итог списка: {money(kzt)} · {money(usd, 'USD')}</p>}
    {savedNotice && <div role="status" className="mt-2"><p>{hiddenNotice ? 'Трата добавлена. Скрыта фильтрами.' : 'Трата добавлена.'}</p>{hiddenNotice && <Button variant="outline" className="min-h-12" onClick={() => { setCategory(''); setPeriod({ from: '', to: '', label: 'Все даты' }); setHiddenNotice(false) }}>Показать</Button>}</div>}
    {filtered.length === 0 ? <p className="py-8 text-center text-on-surface-variant">{data.expenses.length ? 'Нет трат за выбранный период' : 'Пока нет трат'}</p> : <ul className="mt-4 divide-y">{filtered.map(({ expense, index }) => <ExpenseRow key={`${expense.date}-${index}`} expense={expense} categories={data.categories} styles={data.categoryStyles} />)}</ul>}
  </section></CardContent></Card>
}
