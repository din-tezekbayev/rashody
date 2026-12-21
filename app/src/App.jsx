import { useEffect, useState } from 'react'
import SpendCard from './components/SpendCard.jsx'
import SpendForm from './components/SpendForm.jsx'
import './App.css'

const storageKey = 'react-spends'
const initialSpends = [
  { id: 1, category: 'Еда', amount: 5000, date: '16.12.2026', comment: 'Продукты' },
  { id: 2, category: 'Такси', amount: 2500, date: '17.12.2026', comment: '' },
  { id: 3, category: 'Кафе', amount: 12000, date: '18.12.2026', comment: 'Ужин' },
]

function App() {
  const [showSpends, setShowSpends] = useState(true)
  const [spends, setSpends] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      return Array.isArray(saved) ? saved : initialSpends
    } catch {
      return initialSpends
    }
  })
  
  const [storageError, setStorageError] = useState(false)
  const total = spends.reduce((sum, spend) => sum + spend.amount, 0)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(spends))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [spends])

  function addSpend({ category, amount, comment }) {
    const newSpend = {
      id: crypto.randomUUID(),
      category,
      amount,
      comment,
      date: new Date().toLocaleDateString('ru-RU'),
    }
    setSpends((currentSpends) => [...currentSpends, newSpend])
    setShowSpends(true)
  }

  return (
    <main className="min-h-screen bg-surface-container px-4 py-8 font-sans text-on-surface">
      <div className="mx-auto max-w-xl">

        <h1 className="mb-6 text-[28px] font-bold">Учёт расходов на React</h1>

        <SpendForm onAdd={addSpend} />

        {storageError && (
          <p role="alert" className="mb-4 text-sm text-primary">Не удалось сохранить траты в браузере.</p>
        )}

        <p className="mb-4 text-lg font-bold tabular-nums text-primary">
          Итого: {total.toLocaleString('ru-RU')} ₸
        </p>

        <button
          type="button"
          className="mb-4 min-h-[44px] rounded-lg bg-primary px-4 text-surface font-medium"
          aria-expanded={showSpends}
          onClick={() => setShowSpends(!showSpends)}
        >
          {showSpends ? 'Скрыть траты' : 'Показать траты'}
        </button>

        {showSpends && (
          <ul className="space-y-4" aria-label="Список трат">
            {spends.map((spend) => (
              <SpendCard
                key={spend.id}
                category={spend.category}
                amount={spend.amount}
                date={spend.date}
                comment={spend.comment}
              />
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}

export default App
