export interface ClientContact {
  id: number
  surname: string | null
  name: string | null
  email: string | null
  phone: string | null
}

export interface ClientContract {
  number: string
  room: { shortname: string; name: string }
  date_begin: string
  date_end: string | null
  price: number
  deposit: number
  pay_day: number
  status: string
}

export interface ClientPayment {
  date: string
  type: string
  type_label: string
  amount: number
  total: number
  concept: string | null
}

export interface ReadingPoint {
  date: string
  kwt_count: number
}

export interface ElectricityEntry {
  month: string
  reading_start: number | null
  reading_start_date: string | null
  reading_end: number | null
  reading_end_date: string | null
  consumption: number | null
  limit: number | null
  tariff_price: number | null
  amount: number | null
  paid: boolean
  paid_amount: number
}

export interface ElectricityResponse {
  contract: string
  initial_reading: ReadingPoint | null
  current_reading: ReadingPoint | null
  results: ElectricityEntry[]
}

export interface LoginResponse {
  access: string
  contact: ClientContact
}
