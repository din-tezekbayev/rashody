import { useEffect, useState } from 'react'
import BudgetSection from './components/BudgetSection.jsx'
import HistorySection from './components/HistorySection.jsx'
import ReportSection from './components/ReportSection.jsx'
import Greeting from './components/Greeting.jsx'
import FeedbackSection from './components/FeedbackSection.jsx'

const storageKey = 'rashody'
const emptyData = { categories: ['Еда', 'Транспорт', 'Дом'], expenses: [], budgets: [] }

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setFullYear(year, month - 1, day)
  return year > 0 && date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function readData() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === null) return { data: emptyData, error: '' }
    const parsed = JSON.parse(saved)
    if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.expenses) ||
      !['Еда', 'Транспорт', 'Дом'].every((category) => parsed.categories.includes(category)) ||
      !parsed.categories.every((category) => typeof category === 'string' && category.trim()) ||
      !parsed.expenses.every((expense) => expense && parsed.categories.includes(expense.category) &&
        Number.isSafeInteger(expense.amount) && expense.amount > 0 && typeof expense.date === 'string' &&
        validDate(expense.date) && typeof expense.comment === 'string' &&
        (expense.currency === undefined || ['KZT', 'USD'].includes(expense.currency))) ||
      (parsed.budgets !== undefined && (!Array.isArray(parsed.budgets) || !parsed.budgets.every((budget) => budget && typeof budget.month === 'string' && /^\d{4}-\d{2}$/.test(budget.month) && validDate(`${budget.month}-01`) && parsed.categories.includes(budget.category) && Number.isSafeInteger(budget.amount) && budget.amount > 0)))) throw new Error('invalid')
    const keys = new Set()
    const sums = new Map()
    for (const budget of parsed.budgets ?? []) {
      const key = JSON.stringify([budget.month, budget.category])
      const sum = (sums.get(budget.month) ?? 0) + budget.amount
      if (keys.has(key) || !Number.isSafeInteger(sum)) throw new Error('invalid')
      keys.add(key); sums.set(budget.month, sum)
    }
    for (const currency of ['KZT', 'USD']) {
      const total = parsed.expenses.filter((expense) => (expense.currency ?? 'KZT') === currency).reduce((sum, expense) => sum + expense.amount, 0)
      if (!Number.isSafeInteger(total)) throw new Error('invalid')
    }
    return { data: { ...parsed, budgets: parsed.budgets ?? [] }, error: '' }
  } catch {
    return { data: emptyData, error: 'Не удалось прочитать сохранённые данные. Они не изменены; сохранение недоступно.' }
  }
}

export function money(amount, currency = 'KZT') {
  const digits = String(amount).padStart(currency === 'USD' ? 3 : 1, '0')
  const whole = currency === 'USD' ? digits.slice(0, -2) : digits
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return currency === 'USD' ? `${grouped},${digits.slice(-2)} $` : `${grouped} ₸`
}

function App() {
  const [initial] = useState(readData)
  const [data, setData] = useState(initial.data)
  const [error, setError] = useState(initial.error)
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    const refresh = () => { if (!document.hidden) setToday(new Date()) }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  function saveData(next) {
    if (initial.error) return false
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setData(next)
      setError('')
      return true
    } catch {
      setError('Не удалось сохранить данные. Проверьте разрешение браузера и свободное место.')
      return false
    }
  }

  function addExpense(expense) {
    const totalForCurrency = data.expenses.filter((item) => (item.currency ?? 'KZT') === expense.currency)
      .reduce((sum, item) => sum + item.amount, 0)
    if (!Number.isSafeInteger(totalForCurrency + expense.amount)) {
      setError('Сумма слишком велика для точного расчёта.')
      return false
    }
    return saveData({ ...data, expenses: [expense, ...data.expenses] })
  }

  function addCategory(name, color, icon) {
    return saveData({ ...data, categories: [...data.categories, name], categoryStyles: [...(Array.isArray(data.categoryStyles) ? data.categoryStyles : []), { category: name, color, icon }] })
  }

  return (
    <main className="min-h-screen bg-surface-container px-4 py-8 text-on-surface">
      <div className="mx-auto max-w-6xl">
        <Greeting />
        {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
        <div className="grid items-start gap-6 md:grid-cols-[340px_minmax(0,1fr)]">
          <BudgetSection data={data} month={month} onSave={(budgets) => saveData({ ...data, budgets })} disabled={Boolean(initial.error)} />
          <div className="grid gap-6">
            <ReportSection data={data} month={month} />
            <HistorySection data={data} onAdd={addExpense} onCreateCategory={addCategory} disabled={Boolean(initial.error)} />
          </div>
        </div>
        <FeedbackSection />
        <footer className="mt-6 text-sm text-on-surface-variant">Данные сохраняются в этом браузере.</footer>
      </div>
    </main>
  )
}

export default App
