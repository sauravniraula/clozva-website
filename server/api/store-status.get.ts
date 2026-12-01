export default defineEventHandler((event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  return { checkout: checkoutAvailable(event), newsletter: storageAvailable(event) }
})
