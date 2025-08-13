'use client'

import React, { createContext, useContext, useReducer, useEffect } from 'react'

// Enhanced tracking function
const trackCartEvent = (action: string, data: any) => {
  if (typeof window !== 'undefined') {
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: action,
        page: window.location.pathname,
        data: {
          ...data,
          timestamp: new Date().toISOString(),
          cartAction: true,
          devicePixelRatio: window.devicePixelRatio,
          screenResolution: `${window.screen.width}x${window.screen.height}`,
          viewportSize: `${window.innerWidth}x${window.innerHeight}`
        }
      })
    }).catch(console.error)
  }
}

export interface CartItem {
  id: string
  name: string
  category: string
  price: number
  quantity: number
  unit: string
  minOrderQty: number
  image?: string
  specifications?: string
}

export interface CartState {
  items: CartItem[]
  totalItems: number
  totalAmount: number
  isOpen: boolean
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'TOGGLE_CART' }
  | { type: 'OPEN_CART' }
  | { type: 'CLOSE_CART' }

const initialState: CartState = {
  items: [],
  totalItems: 0,
  totalAmount: 0,
  isOpen: false
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItem = state.items.find(item => item.id === action.payload.id)
      
      let newItems: CartItem[]
      if (existingItem) {
        newItems = state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: item.quantity + action.payload.quantity }
            : item
        )
      } else {
        newItems = [...state.items, action.payload]
      }

      const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0)
      const totalAmount = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

      return {
        ...state,
        items: newItems,
        totalItems,
        totalAmount
      }
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(item => item.id !== action.payload)
      const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0)
      const totalAmount = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

      return {
        ...state,
        items: newItems,
        totalItems,
        totalAmount
      }
    }

    case 'UPDATE_QUANTITY': {
      const newItems = state.items.map(item =>
        item.id === action.payload.id
          ? { ...item, quantity: Math.max(action.payload.quantity, item.minOrderQty) }
          : item
      ).filter(item => item.quantity > 0)

      const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0)
      const totalAmount = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

      return {
        ...state,
        items: newItems,
        totalItems,
        totalAmount
      }
    }

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        totalItems: 0,
        totalAmount: 0
      }

    case 'TOGGLE_CART':
      return {
        ...state,
        isOpen: !state.isOpen
      }

    case 'OPEN_CART':
      return {
        ...state,
        isOpen: true
      }

    case 'CLOSE_CART':
      return {
        ...state,
        isOpen: false
      }

    default:
      return state
  }
}

const CartContext = createContext<{
  state: CartState
  dispatch: React.Dispatch<CartAction>
} | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  // Save cart to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('kaashirath-cart', JSON.stringify(state.items))
    }
  }, [state.items])

  // Load cart from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('kaashirath-cart')
      if (savedCart) {
        try {
          const items = JSON.parse(savedCart)
          items.forEach((item: CartItem) => {
            dispatch({ type: 'ADD_ITEM', payload: { ...item, quantity: 0 } })
            dispatch({ type: 'UPDATE_QUANTITY', payload: { id: item.id, quantity: item.quantity } })
          })
        } catch (error) {
          console.error('Error loading cart from localStorage:', error)
        }
      }
    }
  }, [])

  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}

// Helper functions
export const cartHelpers = {
  addItem: (dispatch: React.Dispatch<CartAction>, item: CartItem) => {
    dispatch({ type: 'ADD_ITEM', payload: item })
    trackCartEvent('add_to_cart', {
      productId: item.id,
      product: item.name,
      category: item.category,
      price: item.price,
      quantity: item.quantity,
      productTotal: item.price * item.quantity
    })
  },

  removeItem: (dispatch: React.Dispatch<CartAction>, id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id })
    trackCartEvent('remove_from_cart', {
      productId: id
    })
  },

  updateQuantity: (dispatch: React.Dispatch<CartAction>, id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } })
    trackCartEvent('update_quantity', {
      productId: id,
      quantity: quantity
    })
  },

  clearCart: (dispatch: React.Dispatch<CartAction>) => {
    dispatch({ type: 'CLEAR_CART' })
    trackCartEvent('clear_cart', {})
  },

  toggleCart: (dispatch: React.Dispatch<CartAction>) => {
    dispatch({ type: 'TOGGLE_CART' })
  },

  startCheckout: (dispatch: React.Dispatch<CartAction>, cartState: CartState) => {
    trackCartEvent('checkout_start', {
      cartTotal: cartState.totalAmount,
      cartItemCount: cartState.totalItems,
      items: cartState.items.map(item => ({
        productId: item.id,
        product: item.name,
        category: item.category,
        quantity: item.quantity,
        price: item.price
      }))
    })
  }
}
