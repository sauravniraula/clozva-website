<script setup lang="ts">
import { ArrowLeft, ArrowRight, ChevronRight, Minus, Plus, Ruler, ShoppingBag, Sparkles, Truck } from 'lucide-vue-next'
import { categories, freeShipping, money, productImage, shippingFee, sizes } from '#shared/catalog'
import type { Product } from '#shared/catalog'
import { productPath, shopPath } from '#shared/seo'

const route = useRoute()
definePageMeta({ key: route => route.path })
const id = String(route.params.id)
const { data, error } = await useFetch<Product>(`/api/products/${encodeURIComponent(id)}`)
if (!data.value) throw createError({ statusCode: error.value?.statusCode ?? 500, statusMessage: error.value?.statusCode === 404 ? 'Product not found' : 'Could not load this product', fatal: true })
const product = data.value
const category = categories.find(entry => entry.id === product.category)!
const { data: variants } = await useFetch<Product[]>('/api/products', { query: { category: category.id } })
const { data: storeStatus } = await useStoreStatus()
const productTitle = `${product.name} in ${product.color}`
const productImageAlt = `${productTitle}${product.charms ? ' with clip-in charms' : ''}`
// Head text is rendered per variant from its own data — name, colour, silhouette and charm mix — so
// no two colourways share a title, description or H1. Template and markup only: no product copy,
// price or offer changes.
const productDescription = `${productTitle}. Part of the ${category.name} collection.${product.charms ? ` ${product.charms}` : ''} ${product.description}`
const { origin, url, image } = useStoreSeo({
  path: productPath(product.id),
  title: productTitle,
  description: productDescription,
  image: productImage(product.image),
  imageAlt: productImageAlt,
})
useStoreJsonLd({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Product',
      name: productTitle,
      url: url.value,
      description: productDescription,
      image: image.value,
      color: product.color,
      brand: { '@type': 'Brand', name: 'CLOZVA' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Shop', item: `${origin}${shopPath()}` },
        { '@type': 'ListItem', position: 2, name: category.name, item: `${origin}${shopPath(category.id)}` },
        { '@type': 'ListItem', position: 3, name: productTitle, item: url.value },
      ],
    },
  ],
})
const { add, items } = useBag()
const selected = ref<number>()
const quantity = ref(1)
const message = ref('')
const available = Object.values(product.stock).some(quantity => quantity > 0)
const maxQuantity = computed(() => selected.value ? Math.max(0, Math.min(12, product.stock[selected.value] ?? 0) - (items.value.find(item => item.id === id && item.size === selected.value)?.quantity ?? 0)) : 12)
watch(selected, () => { message.value = ''; quantity.value = Math.min(quantity.value, Math.max(1, maxQuantity.value)) })
watch(maxQuantity, max => { quantity.value = Math.min(quantity.value, Math.max(1, max)) })
function addToBag() {
  if (!selected.value) { message.value = 'Choose a size first.'; return }
  if (!add(product, selected.value, quantity.value)) { message.value = 'There aren’t enough pairs left in this size. Try a smaller quantity or check your bag.'; return }
  message.value = ''
}
</script>

<template>
  <section class="shell detail">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><NuxtLink :to="shopPath()">Shop</NuxtLink><ChevronRight :size="13" /><NuxtLink :to="shopPath(category.id)">{{ category.name }}</NuxtLink><ChevronRight :size="13" /><span>{{ product.color }}</span></nav>
    <div class="detail-grid">
      <div class="detail-media"><img :src="productImage(product.image)" :alt="productImageAlt" width="1024" height="1024" fetchpriority="high"><span v-if="product.compareAt" class="product-badge lime">SALE</span><span class="eyebrow detail-fig">CLOZVA / {{ category.number }}</span></div>
      <div class="detail-copy">
        <p class="eyebrow section-kicker"><span></span> {{ category.title.toUpperCase() }}</p><h1>{{ productTitle }}</h1><div class="detail-price">{{ money(product.price) }} <del v-if="product.compareAt"><span class="sr-only">Original price: </span>{{ money(product.compareAt) }}</del><small v-if="product.compareAt">Save {{ money(product.compareAt - product.price) }}</small></div><p class="detail-description">{{ product.description }}</p>
        <div v-if="product.charms" class="charms-detail"><Sparkles :size="21" /><div><strong>Five clip-in charms included</strong><p>{{ product.charms }}</p></div></div>
        <p class="option-label">Color <span>— {{ product.color }}</span></p>
        <div class="swatches"><NuxtLink v-for="variant in variants" :key="variant.id" :to="`/products/${variant.id}`" :aria-label="variant.color" :title="variant.color" :aria-current="variant.id === id ? 'page' : undefined" :class="{ chosen: variant.id === id }"><span :style="{ background: variant.hex }"></span></NuxtLink></div>
        <div class="size-heading"><p id="size-label" class="option-label">{{ storeStatus?.checkout ? 'Size (EU)' : `Sizes EU ${sizes[0]}–${sizes.at(-1)}` }}</p><NuxtLink to="/help#sizing" class="plain-link"><Ruler :size="16" /> Size guide</NuxtLink></div>
        <template v-if="storeStatus?.checkout">
          <div class="size-options" role="group" aria-labelledby="size-label"><button v-for="size in sizes" :key="size" :disabled="!product.stock[size]" :aria-pressed="selected === size" @click="selected = size">{{ size }}</button></div>
          <p v-if="message" class="form-error" role="alert">{{ message }}</p>
          <div class="purchase-row">
            <div class="quantity product-quantity" role="group" aria-label="Quantity"><button type="button" aria-label="Decrease quantity" :disabled="quantity <= 1" @click="quantity--"><Minus :size="16" /></button><output aria-live="polite" aria-label="Selected quantity">{{ quantity }}</output><button type="button" aria-label="Increase quantity" :disabled="quantity >= maxQuantity" @click="quantity++"><Plus :size="16" /></button></div>
            <button type="button" class="btn btn-dark full add-button" :disabled="!available" @click="addToBag"><ShoppingBag :size="19" /> {{ available ? 'Add to bag' : 'Sold out' }} <ArrowRight class="push" :size="19" /></button>
          </div>
          <p class="product-shipping"><Truck :size="19" /> Test checkout · {{ money(shippingFee) }} U.S. shipping · Free on orders {{ money(freeShipping) }}+</p>
        </template>
        <p v-else class="product-shipping">Online ordering is unavailable.</p>
        <details class="faq"><summary>Materials &amp; care</summary><p>Molded foam upper and sole. Wipe clean with mild soap and water, then let them air-dry out of direct sunlight.</p></details>
        <details v-if="storeStatus?.checkout" class="faq"><summary>Shipping</summary><p>Test checkout accepts U.S. addresses only. <NuxtLink to="/help#delivery" class="plain-link">See shipping information</NuxtLink>.</p></details>
      </div>
    </div>
    <NuxtLink class="text-link back-link" to="/shop"><ArrowLeft :size="18" /> Back to all styles</NuxtLink>
  </section>
</template>
