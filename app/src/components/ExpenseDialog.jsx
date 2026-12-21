import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'
import CategoryDialog from './CategoryDialog.jsx'

function localDate() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function ExpenseDialog({ categories, onAdd, onCreateCategory, disabled }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(categories[0] ?? '')
  const [date, setDate] = useState(localDate)
  const [currency, setCurrency] = useState('KZT')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const raw = amount.trim().replace(/[\s\u00a0\u202f]/g, '')
    const valid = currency === 'USD' ? /^\d+([.,]\d{1,2})?$/.test(raw) : /^\d+$/.test(raw)
    const [whole, fraction = ''] = raw.split(/[.,]/)
    const value = valid ? Number(currency === 'USD' ? whole + fraction.padEnd(2, '0') : whole) : NaN
    if (!Number.isSafeInteger(value) || value <= 0) {
      setError('Введите положительную сумму в допустимом формате.')
      document.getElementById('expense-amount').focus()
      return
    }
    if (!date) { setError('Выберите дату.'); document.getElementById('expense-date').focus(); return }
    if (!onAdd({ amount: value, currency, category, date, comment: comment.trim() })) { setError('Не удалось сохранить трату.'); return }
    setAmount('')
    setComment('')
    setError('')
    setOpen(false)
  }

  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="min-h-12 min-w-12 bg-[#7c203a] text-white" disabled={disabled} aria-label="Добавить трату">+</Button></DialogTrigger><DialogContent className="max-h-[90vh] overflow-y-auto" showCloseButton={false}><DialogTitle>Добавить трату</DialogTitle><DialogDescription>Укажите сумму и категорию.</DialogDescription><form onSubmit={submit} className="grid gap-4" noValidate>
    <div className="grid gap-2"><Label htmlFor="expense-amount">Сумма</Label><Input id="expense-amount" className="min-h-12" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} aria-describedby="expense-error" /></div>
    <fieldset><legend className="mb-2 font-semibold">Категория</legend><div className="flex flex-wrap gap-2">{categories.map((item) => <Button key={item} type="button" variant="outline" className="min-h-12" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}{category === item ? ' ✓' : ''}</Button>)}</div></fieldset>
    <CategoryDialog categories={categories} onCreate={onCreateCategory} onSelect={setCategory} disabled={disabled} />
    <details><summary className="min-h-12 cursor-pointer py-3 text-[#7c203a]">Дополнительно</summary><div className="grid gap-4"><div className="grid gap-2"><Label htmlFor="expense-date">Дата</Label><Input id="expense-date" type="date" className="min-h-12" value={date} onChange={(event) => setDate(event.target.value)} /></div><div className="grid gap-2"><Label htmlFor="expense-currency">Валюта</Label><select id="expense-currency" className="min-h-12 rounded-lg border px-3" value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="KZT">₸ — тенге</option><option value="USD">$ — доллары</option></select></div><div className="grid gap-2"><Label htmlFor="expense-comment">Комментарий</Label><textarea id="expense-comment" className="min-h-12 rounded-lg border p-3" value={comment} onChange={(event) => setComment(event.target.value)} /></div></div></details>
    <p id="expense-error" role="alert" className="text-red-700">{error}</p><div className="flex gap-2"><Button type="submit" className="min-h-12 bg-[#7c203a] text-white">Добавить</Button><Button type="button" variant="outline" className="min-h-12" onClick={() => setOpen(false)}>Закрыть</Button></div>
  </form></DialogContent></Dialog>
}
