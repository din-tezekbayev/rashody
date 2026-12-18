import { useState } from 'react'
import SpendCard from './components/SpendCard.jsx'
import './App.css'

function App() {
  const [showSpends, setShowSpends] = useState(true)
  const spends = [
    { id: 1, category: 'Еда', amount: 5000, date: '16.12.2026', comment: 'Продукты' },
    { id: 2, category: 'Такси', amount: 2500, date: '17.12.2026', comment: '' },
    { id: 3, category: 'Кафе', amount: 12000, date: '18.12.2026', comment: 'Ужин' },
  ]

  return (
    <main className="min-h-screen bg-surface-container px-4 py-8 font-sans text-on-surface">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-6 text-[28px] font-bold">Учёт расходов на React</h1>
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
