import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import type { ClientContract, ClientPayment, ElectricityResponse, ReadingPoint } from '../types/client'

const MONTHS = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
]

function fmtDate(s: string | null): string {
  if (!s) return '—'
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return s
  return d.toLocaleDateString('ru-RU')
}

function fmtMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  if (!y || !m) return ym
  return `${MONTHS[m - 1]} ${y}`
}

function fmtMoney(n: number): string {
  return `${n.toLocaleString('ru-RU')} ₽`
}

type Tab = 'contract' | 'payments' | 'electricity' | 'password'

function ContractTab({ contract }: { contract: ClientContract }) {
  return (
    <div className="card">
      <div className="kv">
        <span>Комната</span>
        <strong>{contract.room.name}</strong>
      </div>
      <div className="kv">
        <span>Период договора</span>
        <strong>{fmtDate(contract.date_begin)} — {fmtDate(contract.date_end)}</strong>
      </div>
      <div className="kv">
        <span>Арендная плата</span>
        <strong>{fmtMoney(contract.price)}</strong>
      </div>
      <div className="kv">
        <span>Депозит</span>
        <strong>{fmtMoney(contract.deposit)}</strong>
      </div>
      <div className="kv">
        <span>День оплаты</span>
        <strong>{contract.pay_day}-е число</strong>
      </div>
    </div>
  )
}

function PaymentsTab({ number }: { number: string }) {
  const [payments, setPayments] = useState<ClientPayment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient.get(`/api/clients/contracts/${number}/payments/`)
      .then(({ data }) => setPayments(data))
      .finally(() => setLoading(false))
  }, [number])

  if (loading) return <p className="muted">Загрузка…</p>
  if (!payments.length) return <p className="muted">Платежей пока нет.</p>

  return (
    <div className="card">
      <table className="table">
        <thead>
          <tr><th>Дата</th><th>Назначение</th><th className="num">Сумма</th></tr>
        </thead>
        <tbody>
          {payments.map((p, i) => (
            <tr key={i}>
              <td>{fmtDate(p.date)}</td>
              <td>{p.concept || p.type_label}</td>
              <td className="num">{fmtMoney(p.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ElectricityTab({ number }: { number: string }) {
  const [data, setData] = useState<ElectricityResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient.get(`/api/clients/contracts/${number}/electricity/`)
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false))
  }, [number])

  if (loading) return <p className="muted">Загрузка…</p>
  if (!data || !data.results.length) return <p className="muted">Данных о потреблении нет.</p>

  const reading = (r: ReadingPoint | null) => (r ? `${r.kwt_count} кВт·ч` : '—')

  return (
    <div className="stack">
      <div className="readings">
        <div className="card reading-card">
          <span className="muted small">Начальное показание</span>
          <strong>{reading(data.initial_reading)}</strong>
          <span className="muted small">{data.initial_reading ? fmtDate(data.initial_reading.date) : ''}</span>
        </div>
        <div className="card reading-card">
          <span className="muted small">Текущее показание</span>
          <strong>{reading(data.current_reading)}</strong>
          <span className="muted small">{data.current_reading ? fmtDate(data.current_reading.date) : ''}</span>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Месяц</th>
              <th className="num">Показание</th>
              <th className="num">Потребление</th>
              <th className="num">Сумма</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {data.results.map((r) => (
              <tr key={r.month}>
                <td>{fmtMonth(r.month)}</td>
                <td className="num">
                  {r.reading_end != null ? `${r.reading_end} кВт·ч` : '—'}
                  {r.reading_end_date ? <div className="muted small">{fmtDate(r.reading_end_date)}</div> : null}
                </td>
                <td className="num">{r.consumption != null ? `${r.consumption} кВт·ч` : '—'}</td>
                <td className="num">
                  {r.amount == null ? '—' : r.amount === 0 ? '0 ₽ (в пределах лимита)' : fmtMoney(r.amount)}
                </td>
                <td>
                  {r.paid
                    ? <span className="badge badge-paid">Оплачено</span>
                    : r.amount != null && r.amount > 0
                      ? <span className="badge badge-due">К оплате</span>
                      : <span className="badge badge-ok">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function PasswordTab() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)
    try {
      await apiClient.post('/api/clients/change-password/', {
        old_password: oldPassword,
        new_password: newPassword,
      })
      setMessage('Пароль изменён. Сейчас вы будете перенаправлены для входа заново.')
      setTimeout(() => {
        logout()
        navigate('/login', { replace: true })
      }, 1500)
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setError(detail ?? 'Не удалось изменить пароль.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Текущий пароль
          <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
        </label>
        <label>
          Новый пароль
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={4} />
        </label>
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading || !oldPassword || newPassword.length < 4}>
          {loading ? 'Сохраняем…' : 'Сменить пароль'}
        </button>
      </form>
    </div>
  )
}

export function DashboardPage() {
  const { contact, logout } = useAuth()
  const [contracts, setContracts] = useState<ClientContract[]>([])
  const [selected, setSelected] = useState<string>('')
  const [tab, setTab] = useState<Tab>('contract')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient.get('/api/clients/contracts/')
      .then(({ data }) => {
        setContracts(data)
        if (data.length) setSelected(data[0].number)
      })
      .finally(() => setLoading(false))
  }, [])

  const activeContract = contracts.find((c) => c.number === selected) ?? null
  const fullName = `${contact?.surname ?? ''} ${contact?.name ?? ''}`.trim()

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <div className="brand">Битца</div>
          <div className="muted small">{fullName}</div>
        </div>
        <button className="logout" onClick={() => { logout() }}>Выйти</button>
      </header>

      <main className="content">
        {loading ? (
          <p className="muted">Загрузка…</p>
        ) : contracts.length === 0 ? (
          <div className="card">
            <p>Активных договоров не найдено. Обратитесь к администрации.</p>
          </div>
        ) : (
          <>
            {contracts.length > 1 && (
              <label className="selector">
                Договор
                <select value={selected} onChange={(e) => setSelected(e.target.value)}>
                  {contracts.map((c) => (
                    <option key={c.number} value={c.number}>{c.room.name}</option>
                  ))}
                </select>
              </label>
            )}

            <div className="tabs">
              <button className={tab === 'contract' ? 'active' : ''} onClick={() => setTab('contract')}>Договор</button>
              <button className={tab === 'payments' ? 'active' : ''} onClick={() => setTab('payments')}>Платежи</button>
              <button className={tab === 'electricity' ? 'active' : ''} onClick={() => setTab('electricity')}>Электричество</button>
              <button className={tab === 'password' ? 'active' : ''} onClick={() => setTab('password')}>Пароль</button>
            </div>

            {activeContract && tab === 'contract' && <ContractTab contract={activeContract} />}
            {activeContract && tab === 'payments' && <PaymentsTab number={activeContract.number} />}
            {activeContract && tab === 'electricity' && <ElectricityTab number={activeContract.number} />}
            {tab === 'password' && <PasswordTab />}
          </>
        )}
      </main>
    </div>
  )
}
