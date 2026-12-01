<script setup lang="ts">
import { freeShipping, money, shippingFee } from '#shared/catalog'
const { data: storeStatus } = await useStoreStatus()

useStoreSeo({
  path: '/help',
  title: 'Ordering, Sizing & Privacy',
  description: 'Check online ordering availability, find your CLOZVA clog size in EU sizes 36–44, and see how the storefront handles your data.',
})
</script>

<template>
  <article class="shell text-page">
    <p class="eyebrow section-kicker"><span></span> THE CLOZVA GUIDE</p><h1>Good to know.</h1>
    <section id="delivery">
      <h2>Online ordering</h2>
      <p v-if="storeStatus?.checkout">Test checkout accepts addresses in all 50 U.S. states and Washington, D.C. It calculates standard shipping at {{ money(shippingFee) }} and applies free shipping to orders of {{ money(freeShipping) }} or more. It saves test orders without charging a payment or shipping products.</p>
      <p v-else>Online ordering is unavailable. You can browse all CLOZVA styles and check the size guide below.</p>
    </section>
    <section id="sizing"><h2>Size guide</h2><p>Our unisex clogs use EU sizes 36–44. Start with your usual EU size. If you’re between sizes, consider sizing up, especially if you plan to wear thick socks.</p></section>
    <section id="privacy">
      <h2>Privacy</h2>
      <p>This site uses Google Tag Manager to load website tags and Microsoft Clarity to analyze how visitors interact with the site.</p>
      <p>If you sign up for the Comfort Club, CLOZVA stores the email address you submit.</p>
      <p v-if="storeStatus?.checkout">Your bag is saved in this browser. Test checkout stores the contact and delivery details you submit with the order. The confirmation stays available in the tab where you checked out.</p>
    </section>
  </article>
</template>
