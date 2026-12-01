<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
useStoreSeo({
  path: '/about',
  title: 'Our Story',
  description: 'Meet CLOZVA and explore its foam clogs, from everyday classics and sculpted platforms to trail styles and the Charm Edit.',
  image: '/images/club.webp',
  imageAlt: 'Sage clogs worn with cream socks on a sunny day',
})
</script>

<template>
  <article class="shell text-page">
    <p class="eyebrow section-kicker"><span></span> A NOTE FROM CLOZVA</p><h1>Take it easy.</h1>
    <p>At CLOZVA (pronounced <em>kloz-vah</em>), we think the shoes you feel best in should look as good as they feel.</p><p>We design foam clogs for everyday wear. Choose classics for easy days, platforms for extra height, trail clogs for the long way home, or the Charm Edit for a pair you can make your own.</p>
    <img src="/images/club.webp" alt="Sage clogs worn with cream socks on a sunny day" width="1280" height="1024">
    <NuxtLink to="/shop" class="btn btn-dark">Explore the collection <ArrowUpRight :size="18" /></NuxtLink>
  </article>
</template>
