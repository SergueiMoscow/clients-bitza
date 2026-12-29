export function toLocalDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('8')) digits = digits.slice(1)
  else if (digits.startsWith('7')) digits = digits.slice(1)
  return digits.slice(0, 10)
}

export function formatPhone(localDigits: string): string {
  const d = localDigits
  let out = '+7'
  if (d.length > 0) out += ` (${d.slice(0, 3)}`
  if (d.length > 3) out += `) ${d.slice(3, 6)}`
  if (d.length > 6) out += `-${d.slice(6, 8)}`
  if (d.length > 8) out += `-${d.slice(8, 10)}`
  return out
}
