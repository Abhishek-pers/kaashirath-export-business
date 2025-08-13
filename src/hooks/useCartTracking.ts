import { useTracking } from './useTracking'

export function useCartTracking() {
  const { trackEvent } = useTracking()

  const trackCartEvent = (
    action: 'add_to_cart' | 'remove_from_cart' | 'update_quantity' | 'clear_cart' | 'checkout_start' | 'checkout_complete',
    data: {
      productId?: string
      product?: string
      category?: string
      price?: number
      quantity?: number
      cartTotal?: number
      cartItemCount?: number
      orderValue?: number
    } = {}
  ) => {
    // Track the cart event with enhanced data
    trackEvent(action, {
      ...data,
      timestamp: new Date().toISOString(),
      devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
      screenResolution: typeof window !== 'undefined' ? `${window.screen.width}x${window.screen.height}` : 'unknown',
      viewportSize: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown'
    })

    // Special logging for high-value events
    if (['add_to_cart', 'checkout_start', 'checkout_complete'].includes(action)) {
      console.log(`📊 Cart Analytics: ${action}`, {
        product: data.product,
        value: data.price && data.quantity ? data.price * data.quantity : 0,
        cartTotal: data.cartTotal,
        timestamp: new Date().toISOString()
      })
    }
  }

  return {
    trackCartEvent
  }
}
