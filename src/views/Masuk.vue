<script setup>
import { ref } from 'vue'
import { supabase } from '../lib/supabase'
const email = ref(''), sandi = ref(''), galat = ref(''), proses = ref(false)
async function masuk() {
  proses.value = true; galat.value = ''
  const { error } = await supabase.auth.signInWithPassword({ email: email.value, password: sandi.value })
  if (error) galat.value = 'Tidak bisa masuk. Periksa email, password, dan koneksi Anda.'
  proses.value = false
}
</script>
<template>
  <main class="masuk">
    <h1>Teman Perjalanan</h1>
    <p>Album, momen, dan obrolan untuk berdua.</p>
    <form @submit.prevent="masuk">
      <label>Email <input v-model="email" type="email" autocomplete="username" required></label>
      <label>Password <input v-model="sandi" type="password" autocomplete="current-password" required></label>
      <p v-if="galat" class="galat" role="alert">{{ galat }}</p>
      <button :disabled="proses">{{ proses ? 'Sedang masuk…' : 'Masuk' }}</button>
    </form>
  </main>
</template>
