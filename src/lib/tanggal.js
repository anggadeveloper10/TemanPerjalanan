// Tanggal disimpan sebagai 'YYYY-MM-DD' dan selalu dibaca sebagai waktu lokal.
export const keTanggal = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const hariIni = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const panjang = s => keTanggal(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
export const cap = s => { const [y, m, d] = s.split('-'); return `${d} ${m} '${y.slice(2)}` }

// Berapa tahun lalu, jika hari ini adalah ulang tahun tanggal s; 0 jika bukan.
export function tahunLalu(s, sekarang = hariIni()) {
  const [y, m, d] = s.split('-').map(Number)
  const [ty, tm, td] = sekarang.split('-').map(Number)
  const kabisat = new Date(ty, 1, 29).getDate() === 29
  const cocok = (m === tm && d === td) || (m === 2 && d === 29 && !kabisat && tm === 2 && td === 28)
  return cocok && ty > y ? ty - y : 0
}
// Hari ke-N sejak tanggal s (hari pertama = 1)
export const hariKe = s => Math.round((keTanggal(hariIni()) - keTanggal(s)) / 864e5) + 1
// Sisa hari menuju perayaan tahunan berikutnya
export function menuju(s) {
  const now = keTanggal(hariIni()), t = keTanggal(s)
  if (t > now) return Math.round((t - now) / 864e5)
  const di = y => new Date(y, t.getMonth(), Math.min(t.getDate(), new Date(y, t.getMonth() + 1, 0).getDate()))
  let n = di(now.getFullYear())
  if (n < now) n = di(now.getFullYear() + 1)
  return Math.round((n - now) / 864e5)
}
