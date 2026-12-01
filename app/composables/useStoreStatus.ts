// Shares the server’s checkout and newsletter capabilities across storefront components.
export function useStoreStatus() {
  return useFetch('/api/store-status', { key: 'store-status' })
}
