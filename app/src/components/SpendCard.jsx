function SpendCard({ category, amount, date, comment }) {
  
  const formattedAmount = Number.isFinite(amount)
    ? `${amount.toLocaleString('ru-RU', { maximumFractionDigits: 0 })} ₸`
    : '—'

  return (
    <li className="rounded-lg bg-surface p-4 shadow-level-1">
      <div className="flex items-start justify-between gap-4">
        <h2 className="min-w-0 break-words text-lg font-semibold">{category}</h2>
        <p className="min-w-0 break-words text-right text-lg font-bold tabular-nums text-primary">
          {formattedAmount}
        </p>
      </div>
      <p className="mt-2 text-sm text-on-surface-variant">{date}</p>
      {comment?.trim() && (
        <p className="mt-2 break-words text-sm text-on-surface-variant">{comment}</p>
      )}
    </li>
  )
}

export default SpendCard
