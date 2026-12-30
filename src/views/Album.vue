<script setup>
import { computed, onMounted, ref } from 'vue'
import { ambilMedia, unggah } from '../lib/media'
import { hariIni } from '../lib/tanggal'
import Cetak from '../Cetak.vue'
import Lihat from '../Lihat.vue'
const media = ref([]), buka = ref(null), saring = ref('semua'), galat = ref(''), status = ref('')
const berkas = ref([]), tanggal = ref(hariIni()), keterangan = ref(''), input = ref()
const album = ref(''), pilihAlbum = ref('')
const albums = computed(() => [...new Set(media.value.map(m => m.album).filter(Boolean))].sort())
async function isi() {
  try { media.value = await ambilMedia() } catch (e) { galat.value = 'Album tidak bisa dimuat: ' + e.message }
}
onMounted(isi)
const tampil = computed(() => media.value.filter(m =>
  (saring.value === 'semua' || (saring.value === 'favorit' ? m.favorit : m.tipe === saring.value)) &&
  (!pilihAlbum.value || m.album === pilihAlbum.value)))
async function simpan() {
  galat.value = ''
  const gagal = []
  for (const [i, f] of berkas.value.entries()) {
    status.value = `Menyimpan ${i + 1} dari ${berkas.value.length}…`
    try { await unggah(f, { tanggal: tanggal.value, keterangan: keterangan.value.trim(), album: album.value.trim() }) } catch (e) { gagal.push(e.message) }
  }
  status.value = gagal.length ? '' : 'Tersimpan'
  galat.value = gagal.join(' ')
  berkas.value = []; keterangan.value = ''; input.value.value = ''
  await isi()
}
</script>
<template>
  <h1>Album</h1>
  <form class="kotak" @submit.prevent="simpan">
    <label>Foto atau video
      <input ref="input" type="file" accept="image/*,video/*" multiple required @change="berkas = [...$event.target.files]; status = ''"></label>
    <label>Tanggal kejadian <input v-model="tanggal" type="date" required></label>
    <label>Keterangan <input v-model="keterangan" maxlength="200"></label>
    <label>Album <input v-model="album" list="album-ada" maxlength="60" placeholder="Liburan, Ulang tahun…"></label>
    <datalist id="album-ada"><option v-for="a in albums" :key="a" :value="a" /></datalist>
    <button :disabled="!berkas.length || status.startsWith('Menyimpan')">Simpan</button>
    <p role="status">{{ status }}</p>
    <p v-if="galat" class="galat" role="alert">{{ galat }}</p>
  </form>
  <div class="saring">
    <button v-for="s in ['semua', 'favorit', 'foto', 'video']" :key="s" :aria-pressed="saring === s" @click="saring = s">{{ s }}</button>
  </div>
  <label v-if="albums.length">Tampilkan album
    <select v-model="pilihAlbum"><option value="">Semua album</option><option v-for="a in albums" :key="a">{{ a }}</option></select></label>
  <div class="kisi"><button v-for="m in tampil" :key="m.id" class="foto" @click="buka = m"><Cetak :m="m" /></button></div>
  <p v-if="!tampil.length">Belum ada file di sini.</p>
  <Lihat v-if="buka" :m="buka" @tutup="buka = null; isi()" @terhapus="buka = null; isi()" />
</template>
