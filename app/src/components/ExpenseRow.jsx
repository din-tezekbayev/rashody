import { money } from '../App.jsx'

export default function ExpenseRow({ expense }) {
  return <li className="flex justify-between gap-4 py-4"><div className="min-w-0"><p className="break-words font-semibold">{expense.category}</p><p className="text-sm text-on-surface-variant">{expense.date.split('-').reverse().join('.')}</p>{expense.comment && <p className="whitespace-pre-wrap break-words text-sm">{expense.comment}</p>}</div><p className="break-all text-right font-semibold">{money(expense.amount, expense.currency ?? 'KZT')}</p></li>
}
