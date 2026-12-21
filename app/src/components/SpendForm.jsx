import { useState } from 'react'

function SpendForm({ onAdd }) {
  
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState({})

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedCategory = category.trim()
    const numericAmount = Number(amount)
    const nextErrors = {}

    if (!trimmedCategory) {
      nextErrors.category = 'Введите категорию.'
    }
    if (Number.isNaN(numericAmount) || !Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Введите сумму в целых тенге больше нуля.'
    }

    setErrors(nextErrors)
    if (nextErrors.category || nextErrors.amount) {
      event.currentTarget.elements.namedItem(nextErrors.category ? 'category' : 'amount').focus()
      return
    }

    onAdd({ category: trimmedCategory, amount: numericAmount, comment: comment.trim() })
    setCategory('')
    setAmount('')
    setComment('')
  }

  return (
    <section className="mb-4 rounded-lg bg-surface p-4 shadow-level-1">
      <h2 className="mb-4 text-lg font-semibold">Добавить трату</h2>
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="spendCategory" className="mb-2 block text-sm font-medium">Категория</label>
          <input
            id="spendCategory"
            name="category"
            type="text"
            className="w-full min-h-[44px] rounded-lg border border-on-surface-variant px-4"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? 'categoryError' : undefined}
          />
          {errors.category && <p id="categoryError" role="alert" className="mt-2 text-sm text-primary">{errors.category}</p>}
        </div>
        <div>
          <label htmlFor="spendAmount" className="mb-2 block text-sm font-medium">Сумма, ₸</label>
          <input
            id="spendAmount"
            name="amount"
            type="number"
            min="1"
            step="1"
            className="w-full min-h-[44px] rounded-lg border border-on-surface-variant px-4"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? 'amountError' : undefined}
          />
          {errors.amount && <p id="amountError" role="alert" className="mt-2 text-sm text-primary">{errors.amount}</p>}
        </div>
        <div>
          <label htmlFor="spendComment" className="mb-2 block text-sm font-medium">Комментарий (необязательно)</label>
          <input
            id="spendComment"
            type="text"
            className="w-full min-h-[44px] rounded-lg border border-on-surface-variant px-4"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>
        <button type="submit" className="min-h-[44px] rounded-lg bg-primary px-4 font-medium text-surface">Добавить</button>
      </form>
    </section>
  )
}

export default SpendForm
