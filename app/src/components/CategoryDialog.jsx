import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog.jsx'

const icons = [['tag', 'Метка'], ['food', 'Еда'], ['transport', 'Транспорт'], ['home', 'Дом'], ['shopping', 'Покупки'], ['health', 'Здоровье'], ['sport', 'Спорт'], ['cafe', 'Кафе'], ['education', 'Образование'], ['fun', 'Развлечения'], ['travel', 'Путешествия'], ['phone', 'Связь'], ['pets', 'Питомцы'], ['gifts', 'Подарки'], ['clothes', 'Одежда'], ['beauty', 'Красота'], ['work', 'Работа'], ['tools', 'Инструменты'], ['family', 'Семья'], ['groceries', 'Продукты'], ['utilities', 'Коммунальные'], ['subscriptions', 'Подписки'], ['wallet', 'Кошелёк'], ['other', 'Другое']]
const colors = ['#1967d2', '#137333', '#a85b00', '#8430ce', '#00757d', '#3f51b5', '#ad1457', '#795548', '#657a18', '#455a64']

export default function CategoryDialog({ categories, onCreate, disabled, onSelect }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState(colors[0])
  const [icon, setIcon] = useState('tag')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const trimmed = name.trim().replace(/\s+/g, ' ')
    if (!trimmed) { setError('Введите название категории.'); document.getElementById('new-category-name').focus(); return }
    const existing = categories.find((item) => item.toLocaleLowerCase('ru').trim() === trimmed.toLocaleLowerCase('ru'))
    if (existing) { onSelect?.(existing); setName(''); setError(''); setOpen(false); return }
    if (!/^#[0-9a-f]{6}$/i.test(color)) { setError('Введите цвет в формате #123456.'); return }
    if (!onCreate(trimmed, color, icon)) { setError('Не удалось сохранить категорию.'); return }
    onSelect?.(trimmed)
    setName(''); setError(''); setOpen(false)
  }

  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button type="button" variant="outline" className="min-h-12" disabled={disabled}>+ Категория</Button></DialogTrigger><DialogContent className="max-h-[90vh] overflow-y-auto" showCloseButton={false}><DialogTitle>Новая категория</DialogTitle><DialogDescription>Выберите название, цвет и значок.</DialogDescription><form onSubmit={submit} className="grid gap-4" noValidate>
    <div className="rounded-lg border p-4" style={{ borderColor: color }}><span className="font-semibold" style={{ color }}>{name.trim() || 'Название категории'}</span><p className="text-sm">Значок: {icons.find(([value]) => value === icon)?.[1]}</p></div>
    <div className="grid gap-2"><Label htmlFor="new-category-name">Название</Label><Input id="new-category-name" className="min-h-12" value={name} onChange={(event) => setName(event.target.value)} /></div>
    <fieldset><legend className="mb-2 font-semibold">Цвет</legend><div className="flex flex-wrap gap-2">{colors.map((item) => <button key={item} type="button" className="h-12 w-12 rounded-full border-2" style={{ backgroundColor: item, borderColor: color === item ? '#202124' : 'transparent' }} onClick={() => setColor(item)} aria-label={`Цвет ${item}`} aria-pressed={color === item} />)}</div></fieldset>
    <div className="grid gap-2"><Label htmlFor="category-color">Свой цвет</Label><Input id="category-color" className="min-h-12" value={color} onChange={(event) => setColor(event.target.value)} /></div>
    <div className="grid gap-2"><Label htmlFor="category-icon">Значок</Label><select id="category-icon" className="min-h-12 rounded-lg border px-3" value={icon} onChange={(event) => setIcon(event.target.value)}>{icons.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
    <p role="alert" className="text-red-700">{error}</p><div className="flex gap-2"><Button type="submit" className="min-h-12 bg-[#7c203a] text-white">Создать</Button><Button type="button" variant="outline" className="min-h-12" onClick={() => setOpen(false)}>Отмена</Button></div>
  </form></DialogContent></Dialog>
}
