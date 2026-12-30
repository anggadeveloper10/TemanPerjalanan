<script setup>
import { onMounted, ref } from 'vue'
import { supabase, siap } from './lib/supabase'
import Masuk from './views/Masuk.vue'
const sesi = ref(null), anggota = ref([]), muat = ref(siap), galat = ref(''), online = ref([])
let hadir
// Online = teman sedang membuka aplikasi.
function pantau(id) {
  if (hadir) supabase.removeChannel(hadir)
  hadir = null; online.value = []
  if (!id) return
  const s = supabase.channel('kehadiran', { config: { private: true, presence: { key: id } } })
  hadir = s
  const umumkan = () => document.hidden ? s.untrack() : s.track({ sejak: Date.now() })
  s.on('presence', { event: 'sync' }, () => { online.value = Object.keys(s.presenceState()) })
    .subscribe(status => { if (status === 'SUBSCRIBED') umumkan() })
}
document.addEventListener('visibilitychange', () => {
  if (!hadir) return
  document.hidden ? hadir.untrack() : hadir.track({ sejak: Date.now() })
})
async function pakai(s) {
  sesi.value = s; anggota.value = []; galat.value = ''
  if (s) {
    const { data, error } = await supabase.from('anggota').select('*')
    if (error) galat.value = error.message; else { anggota.value = data; if (data.length) pantau(s.user.id) }
  }
  muat.value = false
}
onMounted(() => {
  if (!siap) return
  let uid
  // setTimeout: hindari memanggil Supabase di dalam callback auth
  supabase.auth.onAuthStateChange((_e, s) => {
    if (uid === (s?.user.id ?? null)) return
    uid = s?.user.id ?? null
    muat.value = Boolean(s)
    pantau(null)
    setTimeout(() => pakai(s))
  })
})
const keluar = () => supabase.auth.signOut()
</script>
<template>
  <main v-if="!siap"><h1>Belum tersambung</h1><p>Salin <code>.env.example</code> menjadi <code>.env</code>, isi URL dan key Supabase, lalu jalankan ulang.</p></main>
  <main v-else-if="muat"><p>Memuat…</p></main>
  <Masuk v-else-if="!sesi" />
  <main v-else-if="!anggota.length">
    <h1>Akun belum terdaftar</h1>
    <p>{{ galat || 'Jalankan daftarkan-anggota.sql untuk akun ini.' }}</p>
    <button @click="keluar">Keluar</button>
  </main>
  <template v-else>
    <header><span>Teman Perjalanan</span><button class="polos" @click="keluar">Keluar</button></header>
    <main><RouterView v-slot="{ Component }"><component :is="Component" v-bind="$route.path === '/chat' ? { saya: sesi.user.id, anggota, online } : {}" /></RouterView></main>
    <nav aria-label="Menu utama">
      <RouterLink to="/">Beranda</RouterLink><RouterLink to="/album">Album</RouterLink>
      <RouterLink to="/momen">Momen</RouterLink><RouterLink to="/chat">Chat</RouterLink>
    </nav>
  </template>
</template>
