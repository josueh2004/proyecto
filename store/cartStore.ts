// store/cartStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CartItem = {
  id: number
  nombre: string
  precio: number
  cantidad: number
  imagen: string
  categoria: string
}

interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (id: number) => void
  updateQuantity: (id: number, cantidad: number) => void
  clearCart: () => void
  getTotal: () => number
  getTotalItems: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      // 🔥 CORREGIDO: Suma cantidades si el producto ya existe
      addItem: (item) => {
        const currentItems = get().items
        const existingItem = currentItems.find((i) => i.id === item.id)
        
        if (existingItem) {
          set({
            items: currentItems.map((i) =>
              i.id === item.id 
                ? { ...i, cantidad: i.cantidad + item.cantidad } 
                : i
            ),
          })
        } else {
          set({ items: [...currentItems, item] })
        }
      },
      
      removeItem: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) })
      },
      
      updateQuantity: (id, cantidad) => {
        if (cantidad <= 0) {
          get().removeItem(id)
        } else {
          set({
            items: get().items.map((i) =>
              i.id === id ? { ...i, cantidad } : i
            ),
          })
        }
      },
      
      clearCart: () => set({ items: [] }),
      
      getTotal: () => {
        return get().items.reduce((total, item) => total + (item.precio * item.cantidad), 0)
      },
      
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.cantidad, 0)
      },
    }),
    {
      name: 'cart-storage',
    }
  )
)