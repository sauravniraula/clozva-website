import { orderSchema } from '../../utils/order-schema'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  if (!checkoutAvailable(event)) throw createError({ statusCode: 503, statusMessage: 'Online ordering is unavailable' })
  const order = await readValidatedBody(event, orderSchema.parse)
  try {
    const receipt = await (await requireStore(event)).placeOrder(order)
    setResponseStatus(event, 201)
    return receipt
  } catch (error) {
    if (error instanceof StoreConflict) throw createError({ statusCode: 409, statusMessage: error.message })
    throw error
  }
})
