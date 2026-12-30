<script setup>
import { onMounted, ref } from 'vue'
import { supabase } from '../lib/supabase'
import { panjang } from '../lib/tanggal'
const daftar = ref([]), galat = ref('')
const kosong = () => ({ judul: '', tanggal: '', catatan: '', jenis: 'lainnya' })
const jenis = { jadian: 'Jadian', ulang_tahun: 'Ulang tahun', pertemuan: 'Pertemuan pertama', lainnya: 'Lainnya' }
const f = ref(kosong())
async function isi() {
  const { data, error } = await supabase.from('momen').select('*').order('tanggal')
  if (error) galat.value = error.message; else daftar.value = data
}
onMounted(isi)
async function simpan() {
  galat.value = ''
  const { error } = await supabase.from('momen').insert(f.value)
  if (error) return galat.value = 'Gagal menyimpan: ' + error.message
  f.value = kosong(); isi()
}
async function hapus(m) {
  if (!confirm(`Hapus "${m.judul}"?`)) return
  const { error } = await supabase.from('momen').delete().eq('id', m.id)
  if (error) galat.value = 'Gagal menghapus: ' + error.message; else isi()
}
</script>
<template>
  <h1>Momen</h1>
  <form class="kotak" @submit.prevent="simpan">
    <label>Nama momen <input v-model="f.judul" required maxlength="100" placeholder="Pertama kali bertemu"></label>
    <label>Tanggal <input v-model="f.tanggal" type="date" required></label>
    <label>Catatan <textarea v-model="f.catatan" rows="2" /></label>
    <label>Jenis momen <select v-model="f.jenis"><option v-for="(nama, k) in jenis" :key="k" :value="k">{{ nama }}</option></select></label>
    <button>Simpan momen</button>
    <p v-if="galat" class="galat" role="alert">{{ galat }}</p>
  </form>
  <ul class="daftar">
    <li v-for="m in daftar" :key="m.id">
      <span><strong>{{ m.judul }}</strong><small>{{ jenis[m.jenis] }}, {{ panjang(m.tanggal) }}</small><small v-if="m.catatan">{{ m.catatan }}</small></span>
      <button class="polos" @click="hapus(m)">Hapus</button>
    </li>
  </ul>
</template>
