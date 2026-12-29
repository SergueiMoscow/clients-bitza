import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { formatPhone, toLocalDigits } from '../utils/phone'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handlePhoneChange = (value: string) => {
    setPhone(toLocalDigits(value))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(`7${phone}`, password)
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
        <button type="submit" disabled={loading || phone.length !== 10 || !password}>
          {loading ? 'Входим…' : 'Войти'}
        </button>
      </form>
    </div>
  )
}
