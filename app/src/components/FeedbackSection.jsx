import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'
import { Card, CardContent } from './ui/card.jsx'

const empty = { name: '', email: '', phone: '', message: '' }
function validate(values) {
  const name = values.name.trim()
  const email = values.email
  const digits = values.phone.replace(/\D/g, '')
  return {
    name: !name ? 'Введите имя' : name.length > 100 ? 'Имя — не более 100 символов' : !/^[\p{Script=Latin}\p{Script=Cyrillic}]+(?:-[\p{Script=Latin}\p{Script=Cyrillic}]+)*(?: +[\p{Script=Latin}\p{Script=Cyrillic}]+(?:-[\p{Script=Latin}\p{Script=Cyrillic}]+)*)*$/u.test(name) ? 'Введите имя буквами. При необходимости используйте дефис' : '',
    email: !email.trim() ? 'Введите email' : email.length > 254 ? 'Email — не более 254 символов' : !/^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(email) ? 'Введите корректный email, например name@example.com' : '',
    phone: !values.phone || values.phone === '+' ? '' : digits.length > 11 ? 'В номере должно быть 11 цифр' : digits.length !== 11 || !digits.startsWith('7') ? 'Введите номер полностью: +7 (777) 123 45 67' : '',
    message: values.message.length > 300 ? 'Сообщение — не более 300 символов' : '',
  }
}
function formatPhone(value) {
  const digits = value.replace(/\D/g, '')
  if (!digits) return value.includes('+') ? '+' : ''
  return `+${digits.slice(0, 1)}${digits.length > 1 ? ` (${digits.slice(1, 4)}` : ''}${digits.length > 4 ? `) ${digits.slice(4, 7)}` : ''}${digits.length > 7 ? ` ${digits.slice(7, 9)}` : ''}${digits.length > 9 ? ` ${digits.slice(9)}` : ''}`
}
export default function FeedbackSection() {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  function change(field, value) {
    const invalidPhone = field === 'phone' && /[^\d+()\s]/.test(value)
    const clean = field === 'phone' ? formatPhone(value.replace(/[^\d+()\s]/g, '')) : value
    const next = { ...values, [field]: clean }
    setValues(next)
    if (invalidPhone) setErrors((current) => ({ ...current, phone: 'В номере разрешены только цифры' }))
    else if (errors[field] && !validate(next)[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }
  function submit(event) {
    event.preventDefault()
    const next = validate(values)
    setErrors(next); setStatus('')
    const first = Object.keys(next).find((key) => next[key])
    if (first) { document.getElementById(`feedback-${first}`).focus(); return }
    setValues(empty); setStatus('Спасибо, сообщение получено')
  }
  return <Card className="mt-6"><CardContent><section><h2 className="text-xl font-bold">Обратная связь</h2><form className="mt-4 grid gap-4" onSubmit={submit} noValidate>{[['name', 'Имя', 'text'], ['email', 'E-mail', 'email'], ['phone', 'Номер', 'tel'], ['message', 'Сообщение', 'textarea']].map(([field, label, type]) => <div key={field} className="grid gap-2"><Label htmlFor={`feedback-${field}`}>{label}</Label>{type === 'textarea' ? <textarea id={`feedback-${field}`} className="min-h-24 rounded-lg border p-3" value={values[field]} onChange={(event) => change(field, event.target.value)} aria-invalid={Boolean(errors[field])} aria-describedby={`feedback-${field}-error`} /> : <Input id={`feedback-${field}`} type={type} className="min-h-12" value={values[field]} onChange={(event) => change(field, event.target.value)} aria-invalid={Boolean(errors[field])} aria-describedby={`feedback-${field}-error`} />}<p id={`feedback-${field}-error`} className="text-sm text-red-700" aria-live="polite">{errors[field]}</p></div>)}<Button type="submit" className="min-h-12 w-fit bg-[#7c203a] text-white">Отправить</Button></form><p role="status" className="mt-4 text-[#7c203a]">{status}</p></section></CardContent></Card>
}
