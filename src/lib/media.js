import { supabase } from './supabase'
import { hariIni } from './tanggal'
export const MAKS = 50 * 1024 * 1024

// Foto diperkecil (sisi terpanjang 1600px) supaya hemat kuota 1 GB.
async function kompres(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  try {
    const img = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const s = Math.min(1, 1600 / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82))
    return blob && blob.size < file.size ? blob : file
  } catch { return file }
}

// Unggah satu file ke penyimpanan privat, kembalikan path-nya.
export async function simpanFile(file, awalan = '') {
  const isi = await kompres(file)
  if (isi.size > MAKS) throw new Error(`${file.name} lebih dari 50 MB. Potong atau kecilkan videonya dulu.`)
  const ext = isi !== file ? 'jpg' : (file.name.split('.').pop() || 'bin').toLowerCase()
  const path = `${awalan}${crypto.randomUUID()}.${ext}`
  const up = await supabase.storage.from('kenangan').upload(path, isi, { contentType: isi.type.split(';')[0] })
  if (up.error) throw up.error
  return path
}
export const buangFile = path => supabase.storage.from('kenangan').remove([path])

export async function unggah(file, { tanggal, keterangan, album }) {
  const tipe = file.type.startsWith('video/') ? 'video' : 'foto'
  const path = await simpanFile(file)
  const { error } = await supabase.from('media').insert({ path, tipe, tanggal: tanggal || hariIni(), keterangan, album })
  if (error) { await supabase.storage.from('kenangan').remove([path]); throw error }
}

// File bersifat privat, jadi tampilkan lewat tautan sementara (1 jam).
export async function ambilMedia() {
  const { data, error } = await supabase.from('media').select('*')
    .order('tanggal', { ascending: false }).order('dibuat', { ascending: false })
  if (error) throw error
  if (!data.length) return []
  const s = await supabase.storage.from('kenangan').createSignedUrls(data.map(m => m.path), 3600)
  if (s.error) throw s.error
  const peta = Object.fromEntries(s.data.map(x => [x.path, x.signedUrl]))
  return data.map(m => ({ ...m, url: peta[m.path] }))
}

export async function hapusMedia(m) {
  const s = await supabase.storage.from('kenangan').remove([m.path])
  if (s.error) throw s.error
  const { error } = await supabase.from('media').delete().eq('id', m.id)
  if (error) throw error
}

export async function ubahMedia(id, data) {
  const { error } = await supabase.from('media').update(data).eq('id', id)
  if (error) throw error
}

export async function unduh(m) {
  const { data, error } = await supabase.storage.from('kenangan')
    .createSignedUrl(m.path, 60, { download: `teman-perjalanan-${m.tanggal}.${m.path.split('.').pop()}` })
  if (error) throw error
  location.assign(data.signedUrl)
}
