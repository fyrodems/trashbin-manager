export const statusLabel: Record<string, string> = {
  1: 'Aktywny',
  2: 'Zablokowany',
  3: 'Do zatwierdzenia',
  4: 'Aktywna',
  5: 'Zablokowana',
  6: 'Do zatwierdzenia',
  7: 'Aktywne',
  8: 'Nieaktywne',
  9: 'Oczekujący',
  10: 'Zatwierdzony',
  11: 'Odrzucony',
  12: 'Anulowany',
  13: 'Aktualna',
  14: 'Historyczna',
  15: 'Aktualny',
  16: 'Historyczny',
  17: 'Aktualny',
  18: 'Historyczny',
  19: 'Oczekujący',
  20: 'Zatwierdzony',
  21: 'Odrzucony',
  22: 'Aktywny',
  23: 'Historyczny',
  24: 'Aktywny',
  25: 'Oczekujący',
  26: 'Historyczny',
  27: 'Aktywna',
  28: 'Nieaktywna',
}

const success = new Set([1, 4, 7, 10, 13, 15, 17, 20, 22, 24, 27])
const warning = new Set([3, 6, 9, 12, 19, 25])
const danger = new Set([2, 5, 11, 21])

export function statusPresentation(status: string | number | null | undefined) {
  const id = Number(status)
  const label = statusLabel[id] ?? 'Brak danych'
  const tone = success.has(id) ? 'success' : warning.has(id) ? 'warning' : danger.has(id) ? 'danger' : 'neutral'
  return { label, tone }
}
