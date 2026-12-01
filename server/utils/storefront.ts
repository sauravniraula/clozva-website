import { resolve } from 'node:path'
import type { H3Event } from 'h3'
import { productSeeds } from '../../shared/catalog.ts'
import type { Product } from '../../shared/catalog.ts'
import { openPostgresStore } from './postgres-store'
import type { openStore } from './store'

const publicCatalog: Product[] = productSeeds.map(product => ({ ...product, stock: {} }))
let postgres: ReturnType<typeof openPostgresStore> | undefined
let sqlite: Promise<ReturnType<typeof openStore>> | undefined

// Never write serverless orders or subscriptions to an ephemeral filesystem.
const sqliteAvailable = (event: H3Event) => process.env.NETLIFY !== 'true' && !useRuntimeConfig(event).clozvaRequireDatabase
const databaseUrl = () => process.env.DATABASE_URL?.trim()
export const storageAvailable = (event: H3Event) => Boolean(databaseUrl()) || sqliteAvailable(event)

export function checkoutAvailable(event: H3Event) {
  const config = useRuntimeConfig(event)
  return config.clozvaTestCheckout === true && !config.clozvaProductionDeployment && process.env.CONTEXT !== 'production' && storageAvailable(event)
}

export async function requireStore(event: H3Event) {
  const connection = databaseUrl()
  if (connection) return postgres ??= openPostgresStore(connection)
  if (!sqliteAvailable(event)) throw createError({ statusCode: 503, statusMessage: 'Store storage is unavailable' })
  return sqlite ??= import('./store').then(({ openStore }) => openStore(resolve(process.env.CLOZVA_DB_PATH || '.data/clozva.sqlite')))
}

export async function listStoreProducts(event: H3Event) {
  return checkoutAvailable(event) ? (await requireStore(event)).listProducts() : publicCatalog
}

export async function getStoreProduct(event: H3Event, id: string) {
  return checkoutAvailable(event) ? (await requireStore(event)).getProduct(id) : publicCatalog.find(product => product.id === id)
}
