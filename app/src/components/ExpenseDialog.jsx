import { useRef, useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'
import CategoryDialog from './CategoryDialog.jsx'
import CategoryIcon from './CategoryIcon.jsx'

function localDate() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function ExpenseDialog({ categories, styles, onAdd, onCreateCategory, disabled, selectedCategory }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(categories[0] ?? '')
  const [date, setDate] = useState(localDate)
  const [currency, setCurrency] = useState('KZT')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const draft = useRef(false)
  const submitting = useRef(false)

  function changeAmount(event) {
    const value = event.target.value
    const cursor = event.target.selectionStart
    const before = value.slice(0, cursor).replace(/\s/g, '').length
    const compact = value.replace(/\s/g, '')
    const formatted = compact.replace(/^(\d+)/, (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' '))
    setAmount(formatted)
    draft.current = true
    let position = 0
    let count = 0
    while (position < formatted.length && count < before) { if (!/\s/.test(formatted[position])) count += 1; position += 1 }
    requestAnimationFrame(() => event.target.setSelectionRange(position, position))
  }

  function submit(event) {
    event.preventDefault()
    if (submitting.current) return
    const raw = amount.trim().replace(/[\s\u00a0\u202f]/g, '')
    const valid = currency === 'USD' ? /^\d+([.,]\d{1,2})?$/.test(raw) : /^\d+$/.test(raw)
    const [whole, fraction = ''] = raw.split(/[.,]/)
    const value = valid ? Number(currency === 'USD' ? whole + fraction.padEnd(2, '0') : whole) : NaN
    if (!Number.isSafeInteger(value) || value <= 0) {
      setError('Введите положительную сумму в допустимом формате.')
      document.getElementById('expense-amount').focus()
      return
    }
    if (!date) { setError('Выберите дату.'); setDetailsOpen(true); requestAnimationFrame(() => document.getElementById('expense-date')?.focus()); return }
    submitting.current = true
    if (!onAdd({ amount: value, currency, category, date, comment: comment.trim() })) { submitting.current = false; setError('Не удалось сохранить трату.'); return }
    setAmount('')
    setComment('')
    setError('')
    setOpen(false)
    draft.current = false
    requestAnimationFrame(() => { submitting.current = false })
  }

  return <Dialog open={open} onOpenChange={(next) => { if (next && !draft.current && selectedCategory) setCategory(selectedCategory); setOpen(next) }}><DialogTrigger asChild><Button className="min-h-12 min-w-12 bg-[#7c203a] text-white" disabled={disabled} aria-label="Добавить трату">+</Button></DialogTrigger><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogTitle>Добавить трату</DialogTitle><DialogDescription>Укажите сумму и категорию.</DialogDescription><form onSubmit={submit} className="grid gap-4" noValidate>
    <div className="grid gap-2"><Label htmlFor="expense-amount">Сумма</Label><Input id="expense-amount" className="min-h-12" inputMode="decimal" value={amount} onChange={changeAmount} aria-describedby="expense-error" /></div>
    <fieldset className="min-w-0"><legend className="mb-2 font-semibold">Категория</legend><div className="flex gap-2 overflow-x-auto pb-2">{categories.map((item) => <Button key={item} type="button" variant="outline" className="min-h-12" aria-pressed={category === item} onClick={() => { setCategory(item); draft.current = true }}><CategoryIcon category={item} categories={categories} styles={styles} />{item}{category === item ? ' ✓' : ''}</Button>)}</div></fieldset>
    <CategoryDialog categories={categories} onCreate={onCreateCategory} onSelect={setCategory} disabled={disabled} />
    <details open={detailsOpen} onToggle={(event) => setDetailsOpen(event.currentTarget.open)}><summary className="min-h-12 cursor-pointer py-3 text-[#7c203a]">Дополнительно · {date.split('-').reverse().join('.')} · {currency === 'USD' ? '$' : '₸'}</summary><div className="grid gap-4"><div className="grid gap-2"><Label htmlFor="expense-date">Дата</Label><Input id="expense-date" type="date" className="min-h-12" value={date} onChange={(event) => { setDate(event.target.value); draft.current = true }} /></div><div className="grid gap-2"><Label htmlFor="expense-currency">Валюта</Label><select id="expense-currency" className="min-h-12 rounded-lg border px-3" value={currency} onChange={(event) => { setCurrency(event.target.value); draft.current = true }}><option value="KZT">₸ — тенге</option><option value="USD">$ — доллары</option></select></div><div className="grid gap-2"><Label htmlFor="expense-comment">Комментарий</Label><textarea id="expense-comment" className="min-h-12 rounded-lg border p-3" value={comment} onChange={(event) => { setComment(event.target.value); draft.current = true }} /></div></div></details>
    <p id="expense-error" role="alert" className="text-red-700">{error}</p><div className="sticky bottom-0 flex gap-2 bg-popover py-2"><Button type="submit" className="min-h-12 bg-[#7c203a] text-white">Добавить</Button><Button type="button" variant="outline" className="min-h-12" onClick={() => setOpen(false)}>Закрыть</Button></div>
  </form></DialogContent></Dialog>
}
