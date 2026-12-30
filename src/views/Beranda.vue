<script setup>
import { computed, onMounted, ref } from 'vue'
import { supabase } from '../lib/supabase'
import { ambilMedia } from '../lib/media'
import { tahunLalu, hariKe, menuju, panjang } from '../lib/tanggal'
import Cetak from '../Cetak.vue'
import Lihat from '../Lihat.vue'
const media = ref([]), momen = ref([]), buka = ref(null), galat = ref(''), muat = ref(true)
async function isi() {
  try {
    media.value = await ambilMedia()
    const r = await supabase.from('momen').select('*')
    if (r.error) throw r.error
    momen.value = r.data
  } catch (e) { galat.value = 'Data tidak bisa dimuat: ' + e.message }
  muat.value = false
}
onMounted(isi)
const jadian = computed(() => momen.value.find(m => m.jenis === 'jadian'))
const kenangan = computed(() => media.value.map(m => ({ ...m, n: tahunLalu(m.tanggal) })).filter(m => m.n).sort((a, b) => a.n - b.n))
const momenLalu = computed(() => momen.value.map(m => ({ ...m, n: tahunLalu(m.tanggal) })).filter(m => m.n))
const dekat = computed(() => momen.value.map(m => ({ ...m, sisa: menuju(m.tanggal) })).sort((a, b) => a.sisa - b.sisa).slice(0, 3))
</script>
<template>
  <h1 v-if="jadian && hariKe(jadian.tanggal) > 0">Hari ke-{{ hariKe(jadian.tanggal).toLocaleString('id-ID') }} bersama</h1>
  <h1 v-else>Halo, kalian berdua</h1>
  <p v-if="galat" class="galat" role="alert">{{ galat }}</p>
  <p v-if="muat">Memuat…</p>
  <template v-else>
    <section v-if="kenangan.length || momenLalu.length" class="hari-ini">
      <h2>Di hari ini, dulu</h2>
      <p v-for="m in momenLalu" :key="m.id">{{ m.n }} tahun yang lalu: <strong>{{ m.judul }}</strong></p>
      <div v-for="m in kenangan" :key="m.id">
        <p>{{ m.n }} tahun yang lalu</p>
        <button class="foto" @click="buka = m"><Cetak :m="m" /></button>
      </div>
    </section>
    <section v-else-if="media.length">
      <h2>Terakhir disimpan</h2>
      <button class="foto" @click="buka = media[0]"><Cetak :m="media[0]" /></button>
    </section>
    <p v-else>Belum ada kenangan. <RouterLink to="/album">Simpan foto pertama</RouterLink></p>
    <section>
      <h2>Tanggal yang mendekat</h2>
      <ul class="daftar">
        <li v-for="m in dekat" :key="m.id"><span><strong>{{ m.judul }}</strong><small>{{ panjang(m.tanggal) }}</small></span>
          <span>{{ m.sisa === 0 ? 'Hari ini' : m.sisa + ' hari lagi' }}</span></li>
      </ul>
      <p v-if="!dekat.length">Belum ada tanggal. <RouterLink to="/momen">Tambah tanggal jadian</RouterLink></p>
    </section>
  </template>
  <Lihat v-if="buka" :m="buka" @tutup="buka = null" @terhapus="buka = null; isi()" />
</template>
