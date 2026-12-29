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

export interface ElectricityEntry {
  month: string
  consumption: number | null
  limit: number | null
  tariff_price: number | null
  amount: number | null
  paid: boolean
  paid_amount: number
}

export interface LoginResponse {
  access: string
  contact: ClientContact
}
