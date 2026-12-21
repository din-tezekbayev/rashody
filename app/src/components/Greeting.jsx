import { useState } from 'react'
import { Button } from './ui/button.jsx'

const tips = ['Записывайте траты сразу после покупки.', 'Проверяйте расходы по категориям.', 'Сохраняйте чеки для точного учёта.', 'Сравнивайте траты с бюджетом.', 'Записывайте даже небольшие покупки.', 'Раз в неделю открывайте отчёт за месяц.']

export default function Greeting() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * tips.length))
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'
  return <header className="mb-6 sm:flex sm:items-start sm:justify-between"><div><h1 className="text-[28px] font-bold">Расходы</h1><p className="mt-2 font-semibold text-[#7c203a]">{greeting}</p><p className="mt-1 text-sm text-on-surface-variant">Совет дня: {tips[index]}</p><Button type="button" variant="outline" className="mt-2 min-h-12" onClick={() => setIndex((index + 1) % tips.length)}>Ещё совет</Button></div><p className="mt-2 text-sm text-on-surface-variant">Личный учёт расходов</p></header>
}
