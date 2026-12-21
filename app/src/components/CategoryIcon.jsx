import { Tag, Utensils, Bus, House, ShoppingBag, Heart, Activity, Coffee, GraduationCap, Smile, Plane, Phone, PawPrint, Gift, Shirt, Sparkles, Briefcase, Wrench, Users, ShoppingCart, Droplet, CreditCard, Wallet, CircleHelp } from 'lucide-react'

const icons = { tag: Tag, food: Utensils, transport: Bus, home: House, shopping: ShoppingBag, health: Heart, sport: Activity, cafe: Coffee, education: GraduationCap, fun: Smile, travel: Plane, phone: Phone, pets: PawPrint, gifts: Gift, clothes: Shirt, beauty: Sparkles, work: Briefcase, tools: Wrench, family: Users, groceries: ShoppingCart, utilities: Droplet, subscriptions: CreditCard, wallet: Wallet, other: CircleHelp }
const colors = ['#1967d2', '#137333', '#a85b00', '#8430ce', '#00757d']

function readableColor(color) {
  const channels = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16))
  const luminance = (values) => values.map((channel) => { const value = channel / 255; return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4 }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0)
  while (luminance(channels) > 0.15) for (let index = 0; index < channels.length; index += 1) channels[index] = Math.floor(channels[index] * 0.9)
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

export default function CategoryIcon({ category, categories, styles }) {
  const index = Math.max(0, categories.indexOf(category))
  const style = Array.isArray(styles) ? styles.find((item) => item?.category === category) : null
  const icon = style?.icon ?? ['food', 'transport', 'home'][index] ?? 'tag'
  const Icon = icons[icon] ?? Tag
  const color = /^#[0-9a-f]{6}$/i.test(style?.color ?? '') ? style.color : colors[index % colors.length]
  return <span aria-hidden="true" className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f3f3f3]" style={{ color: readableColor(color) }}><Icon size={18} /></span>
}
