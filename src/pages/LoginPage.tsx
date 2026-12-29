import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

function formatPhone(digits: string): string {
  if (!digits) return ''
  let d = digits
  if (d.startsWith('8')) d = '7' + d.slice(1)
  if (d.length === 10) d = '7' + d
  const p = (start: number, end: number) => d.slice(start, end)
  let out = '+7'
  if (p(1, 4)) out += ` (${p(1, 4)}`
  if (p(4, 7)) out += `) ${p(4, 7)}`
  if (p(7, 9)) out += `-${p(7, 9)}`
  if (p(9, 11)) out += `-${p(9, 11)}`
  return out
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handlePhoneChange = (value: string) => {
    setPhone(value.replace(/\D/g, '').slice(0, 11))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(phone, password)
      navigate('/', { replace: true })
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setError(detail ?? 'Не удалось войти. Проверьте телефон и пароль.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1>Личный кабинет</h1>
        <p className="login-subtitle">Аренда и электричество — для арендаторов</p>
        <label>
          Телефон
          <input
            type="tel"
            inputMode="tel"
            placeholder="+7 (999) 999-99-99"
            value={formatPhone(phone)}
            onChange={(e) => handlePhoneChange(e.target.value)}
            autoFocus
            autoComplete="tel"
          />
        </label>
        <label>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <p className="hint-text">Пароль — серия и номер паспорта без пробелов (например, 1234567890).</p>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading || !phone || !password}>
          {loading ? 'Входим…' : 'Войти'}
        </button>
      </form>
    </div>
  )
}
