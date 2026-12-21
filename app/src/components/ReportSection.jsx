import { useState } from 'react'
import { money } from '../App.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { Label } from './ui/label.jsx'

export default function ReportSection({ data, month }) {
  const [status, setStatus] = useState('')
  const [fallback, setFallback] = useState(false)
  const current = data.expenses.filter((expense) => expense.date.startsWith(month))
  const [year, monthNumber] = month.split('-').map(Number)
  const previousDate = new Date(year, monthNumber - 2, 1)
  const previousMonth = `${previousDate.getFullYear()}-${String(previousDate.getMonth() + 1).padStart(2, '0')}`
  const previous = data.expenses.filter((expense) => expense.date.startsWith(previousMonth))
  function total(items, currency) { return items.filter((expense) => (expense.currency ?? 'KZT') === currency).reduce((sum, expense) => sum + expense.amount, 0) }
  const categories = data.categories.map((category) => ({ category, kzt: total(current.filter((expense) => expense.category === category), 'KZT'), usd: total(current.filter((expense) => expense.category === category), 'USD') })).filter((item) => item.kzt || item.usd)
  function comparison(currency) { const difference = total(current, currency) - total(previous, currency); return difference === 0 ? 'Без изменений' : `${difference > 0 ? 'Больше' : 'Меньше'} на ${money(Math.abs(difference), currency)}` }
  const report = [`Отчёт за ${month}`, `Итого: ${money(total(current, 'KZT'))} · ${money(total(current, 'USD'), 'USD')}`, ...(categories.length ? categories.map((item) => `${item.category}: ${money(item.kzt)} · ${money(item.usd, 'USD')}`) : ['За этот месяц трат нет']), `Сравнение с ${previousMonth}:`, `Тенге: ${comparison('KZT')}`, `Доллары: ${comparison('USD')}`].join('\n')
  async function copy() {
    try { await navigator.clipboard.writeText(report); setFallback(false); setStatus('Отчёт скопирован.') } catch { setFallback(true); setStatus('Не удалось скопировать. Выделите текст вручную.') }
  }
  return <Card><CardContent><section><h2 className="text-xl font-bold">Отчёт за месяц</h2><p className="text-sm">{month}</p><p className="mt-3 font-semibold">Итого: {money(total(current, 'KZT'))} · {money(total(current, 'USD'), 'USD')}</p>{categories.length === 0 ? <p>За этот месяц трат нет</p> : <ul className="mt-3 space-y-2">{categories.map((item) => <li key={item.category} className="break-words"><strong>{item.category}</strong>: {money(item.kzt)} · {money(item.usd, 'USD')}</li>)}</ul>}<h3 className="mt-4 font-semibold">Сравнение с прошлым месяцем</h3><p className="text-sm">{previousMonth}</p><p>Тенге: {comparison('KZT')}</p><p>Доллары: {comparison('USD')}</p><Button type="button" variant="outline" className="mt-4 min-h-12" onClick={copy}>Скопировать отчёт</Button><p role="status" className="text-sm">{status}</p>{fallback && <div className="mt-3 grid gap-2"><Label htmlFor="report-text">Скопируйте текст вручную</Label><textarea id="report-text" className="min-h-48 w-full rounded-lg border p-3" readOnly value={report} /></div>}</section></CardContent></Card>
}
