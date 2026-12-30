<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { supabase } from '../lib/supabase'
import { simpanFile, buangFile } from '../lib/media'
const props = defineProps({ saya: String, anggota: Array, online: Array })
const pesan = ref([]), teks = ref(''), galat = ref(''), ujung = ref(), tautan = ref({})
const sibuk = ref(false), merekam = ref(false), emoji = ref(false)
const teman = props.anggota.find(a => a.user_id !== props.saya)
const daftarEmoji = ['❤️', '🥰', '😘', '😂', '🥺', '😭', '🤗', '👍', '🌹', '✨']
let saluran, perekam, batas

async function isi() {
  const { data, error } = await supabase.from('pesan').select('*').order('id', { ascending: false }).limit(200)
  if (error) return galat.value = 'Pesan tidak bisa dimuat: ' + error.message
  // tautan sementara hanya dibuat untuk lampiran baru, supaya pemutar tidak mengulang
  const baruFile = data.map(p => p.lampiran).filter(x => x && !tautan.value[x])
  if (baruFile.length) {
    const s = await supabase.storage.from('kenangan').createSignedUrls(baruFile, 86400)
    s.data?.forEach(x => { tautan.value[x.path] = x.signedUrl })
  }
  const baru = data.length && data[0].id !== pesan.value.at(-1)?.id
  pesan.value = data.reverse()
  if (baru) { await nextTick(); ujung.value?.scrollIntoView() }
  tandaiDibaca()
}
async function tandaiDibaca() {
  if (document.hidden || !pesan.value.some(p => p.pengirim !== props.saya && !p.dibaca)) return
  await supabase.from('pesan').update({ dibaca: new Date().toISOString() }).neq('pengirim', props.saya).is('dibaca', null)
}
async function kirim() {
  const t = teks.value.trim()
  if (!t) return
  teks.value = ''; galat.value = ''; emoji.value = false
  const { error } = await supabase.from('pesan').insert({ isi: t })
  if (error) { teks.value = t; galat.value = 'Pesan belum terkirim. Coba lagi.' } else isi()
}
async function kirimFile(file, jenis) {
  sibuk.value = true; galat.value = ''
  try {
    const lampiran = await simpanFile(file, 'chat/')
    const { error } = await supabase.from('pesan').insert({ jenis, lampiran })
    if (error) { await buangFile(lampiran); throw error }
    await isi()
  } catch (e) { galat.value = 'Belum terkirim: ' + e.message }
  sibuk.value = false
}
function pilih(e) {
  const f = e.target.files[0]
  e.target.value = ''
  if (f) kirimFile(f, f.type.startsWith('video/') ? 'video' : 'foto')
}
async function rekam() {
  if (merekam.value) return perekam.stop()
  galat.value = ''
  let aliran
  try {
    aliran = await navigator.mediaDevices.getUserMedia({ audio: true })
    const tipe = ['audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t))
    perekam = new MediaRecorder(aliran, tipe ? { mimeType: tipe } : {})
  } catch {
    aliran?.getTracks().forEach(t => t.stop())
    return galat.value = 'Mikrofon tidak bisa dipakai. Beri izin mikrofon di pengaturan browser.'
  }
  const potongan = []
  perekam.ondataavailable = e => potongan.push(e.data)
  perekam.onstop = () => {
    clearTimeout(batas); merekam.value = false
    aliran.getTracks().forEach(t => t.stop())
    if (perekam.batal) return
    const mime = perekam.mimeType.split(';')[0]
    kirimFile(new File(potongan, `suara.${mime.split('/')[1]}`, { type: mime }), 'suara')
  }
  perekam.start(); merekam.value = true
  batas = setTimeout(() => perekam.stop(), 5 * 60 * 1000)
}
function batal() { perekam.batal = true; perekam.stop() }
async function hapus(p) {
  if (!confirm('Hapus pesan ini untuk berdua?')) return
  const { error } = await supabase.from('pesan').delete().eq('id', p.id)
  if (error) return galat.value = 'Gagal menghapus pesan.'
  if (p.lampiran) await buangFile(p.lampiran)
  isi()
}
const jam = s => new Date(s).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
onMounted(() => {
  isi()
  saluran = supabase.channel('obrolan')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'pesan' }, isi)
    .subscribe()
  document.addEventListener('visibilitychange', isi)
})
onUnmounted(() => {
  if (merekam.value) batal()
  supabase.removeChannel(saluran); document.removeEventListener('visibilitychange', isi)
})
</script>
<template>
  <h1>{{ teman?.nama || 'Chat' }}</h1>
  <p class="status" :class="{ on: online.includes(teman?.user_id) }">{{ online.includes(teman?.user_id) ? 'Sedang online' : 'Sedang offline' }}</p>
  <ol class="obrolan">
    <li v-for="p in pesan" :key="p.id" :class="{ saya: p.pengirim === saya }">
      <img v-if="p.jenis === 'foto'" :src="tautan[p.lampiran]" alt="Foto di chat">
      <video v-else-if="p.jenis === 'video'" :src="tautan[p.lampiran]" controls playsinline preload="metadata" />
      <audio v-else-if="p.jenis === 'suara'" :src="tautan[p.lampiran]" controls preload="metadata" />
      <p v-else>{{ p.isi }}</p>
      <small>{{ jam(p.dibuat) }}<template v-if="p.pengirim === saya">, {{ p.dibaca ? 'dibaca' : 'terkirim' }}
        <button class="polos" @click="hapus(p)">Hapus</button></template></small>
    </li>
  </ol>
  <p v-if="!pesan.length">Belum ada pesan. Sapa duluan.</p>
  <div ref="ujung" class="ujung" />
  <form class="tulis" @submit.prevent="kirim">
    <p v-if="galat" class="galat" role="alert">{{ galat }}</p>
    <p v-if="sibuk" class="penuh" role="status">Mengirim…</p>
    <div v-if="emoji" class="penuh emoji"><button v-for="e in daftarEmoji" :key="e" type="button" class="polos" @click="teks += e">{{ e }}</button></div>
    <template v-if="merekam">
      <p class="rekaman" role="status">Merekam suara…</p>
      <button type="button" class="polos" @click="batal">Batal</button>
      <button type="button" @click="rekam">Kirim suara</button>
    </template>
    <template v-else>
      <label class="ikon" aria-label="Kirim foto atau video">＋<input type="file" accept="image/*,video/*" :disabled="sibuk" @change="pilih"></label>
      <button type="button" class="ikon" aria-label="Emoji" :aria-pressed="emoji" @click="emoji = !emoji">☺</button>
      <input v-model="teks" aria-label="Tulis pesan" placeholder="Tulis pesan" maxlength="4000" autocomplete="off">
      <button v-if="teks.trim()">Kirim</button>
      <button v-else type="button" :disabled="sibuk" @click="rekam">Suara</button>
    </template>
  </form>
</template>
