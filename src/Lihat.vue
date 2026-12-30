<script setup>
import { onMounted, ref } from 'vue'
import Cetak from './Cetak.vue'
import { hapusMedia, ubahMedia, unduh } from './lib/media'
const props = defineProps({ m: Object })
const emit = defineEmits(['tutup', 'terhapus'])
const dialog = ref(), galat = ref(''), status = ref('')
const favorit = ref(props.m.favorit), keterangan = ref(props.m.keterangan), album = ref(props.m.album)
async function jalankan(aksi) {
  galat.value = ''; status.value = ''
  try { await aksi(); return true } catch (e) { galat.value = 'Gagal: ' + e.message; return false }
}
const suka = () => jalankan(async () => { await ubahMedia(props.m.id, { favorit: !favorit.value }); favorit.value = !favorit.value })
async function simpan() {
  if (await jalankan(() => ubahMedia(props.m.id, { keterangan: keterangan.value.trim(), album: album.value.trim() }))) status.value = 'Perubahan tersimpan'
}
onMounted(() => dialog.value.showModal())
async function hapus() {
  if (!confirm('Hapus kenangan ini untuk selamanya?')) return
  try { await hapusMedia(props.m); emit('terhapus') } catch (e) { galat.value = 'Gagal menghapus: ' + e.message }
}
</script>
<template>
  <dialog ref="dialog" class="lihat" @close="emit('tutup')">
    <Cetak :m="m" penuh />
    <div class="baris">
      <button class="polos" :aria-pressed="favorit" @click="suka">{{ favorit ? '♥ Favorit' : '♡ Jadikan favorit' }}</button>
      <button class="polos" @click="jalankan(() => unduh(m))">Unduh</button>
    </div>
    <details><summary>Ubah keterangan dan album</summary>
      <form @submit.prevent="simpan">
        <label>Keterangan <input v-model="keterangan" maxlength="200"></label>
        <label>Album <input v-model="album" maxlength="60"></label>
        <button>Simpan perubahan</button>
        <p role="status">{{ status }}</p>
      </form>
    </details>
    <p v-if="galat" class="galat" role="alert">{{ galat }}</p>
    <div class="baris">
      <button class="polos" @click="hapus">Hapus</button>
      <button @click="dialog.close()">Tutup</button>
    </div>
  </dialog>
</template>
