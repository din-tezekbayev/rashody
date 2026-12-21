import { Tag, Utensils, Bus, House, ShoppingBag, Heart, Activity, Coffee, GraduationCap, Smile, Plane, Phone, PawPrint, Gift, Shirt, Sparkles, Briefcase, Wrench, Users, ShoppingCart, Droplet, CreditCard, Wallet, CircleHelp } from 'lucide-react'

const icons = { tag: Tag, food: Utensils, transport: Bus, home: House, shopping: ShoppingBag, health: Heart, sport: Activity, cafe: Coffee, education: GraduationCap, fun: Smile, travel: Plane, phone: Phone, pets: PawPrint, gifts: Gift, clothes: Shirt, beauty: Sparkles, work: Briefcase, tools: Wrench, family: Users, groceries: ShoppingCart, utilities: Droplet, subscriptions: CreditCard, wallet: Wallet, other: CircleHelp }
const colors = ['#1967d2', '#137333', '#a85b00', '#8430ce', '#00757d']

export default function CategoryIcon({ category, categories, styles }) {
  const index = Math.max(0, categories.indexOf(category))
  const style = Array.isArray(styles) ? styles.find((item) => item?.category === category) : null
  const icon = style?.icon ?? ['food', 'transport', 'home'][index] ?? 'tag'
  const Icon = icons[icon] ?? Tag
  const color = /^#[0-9a-f]{6}$/i.test(style?.color ?? '') ? style.color : colors[index % colors.length]
  return <span aria-hidden="true" className="inline-flex size-8 shrink-0 items-center justify-center rounded-full" style={{ color, backgroundColor: `${color}22` }}><Icon size={18} /></span>
}
