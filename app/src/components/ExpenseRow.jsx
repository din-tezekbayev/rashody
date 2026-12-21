import { money } from '../App.jsx'
import CategoryIcon from './CategoryIcon.jsx'

export default function ExpenseRow({ expense, categories, styles }) {
  return <li className="flex justify-between gap-4 py-4"><CategoryIcon category={expense.category} categories={categories} styles={styles} /><div className="min-w-0 flex-1"><p className="break-words font-semibold">{expense.category}</p><p className="text-sm text-on-surface-variant">{expense.date.split('-').reverse().join('.')}</p>{expense.comment && <p className="whitespace-pre-wrap break-words text-sm">{expense.comment}</p>}</div><p className="break-all text-right font-semibold">{money(expense.amount, expense.currency ?? 'KZT')}</p></li>
}
