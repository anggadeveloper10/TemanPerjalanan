<!-- Satu lembar foto cetak dengan cap tanggal ala kamera film -->
<script setup>
import { cap } from './lib/tanggal'
defineProps({ m: Object, penuh: Boolean })
</script>
<template>
  <figure class="cetak">
    <div class="bingkai">
      <video v-if="m.tipe === 'video'" :src="m.url" :controls="penuh" preload="metadata" playsinline />
      <img v-else :src="m.url" :alt="m.keterangan || 'Foto kenangan'" loading="lazy">
      <span class="stempel">{{ cap(m.tanggal) }}</span>
    </div>
    <figcaption v-if="m.keterangan">{{ m.keterangan }}</figcaption>
  </figure>
</template>
