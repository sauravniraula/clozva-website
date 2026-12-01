<script setup lang="ts">
useSeoMeta({ titleTemplate: title => title ? `${title} · CLOZVA` : 'CLOZVA — Comfort looks good.' })
const { data: storeStatus } = await useStoreStatus()
const { restore } = useBag()
onMounted(() => { if (storeStatus.value?.checkout) restore() })
</script>

<template>
  <div>
    <a class="skip" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main"><NuxtPage /></main>
    <SiteFooter />
    <BagDrawer v-if="storeStatus?.checkout" />
  </div>
</template>
