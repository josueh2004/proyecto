// store/wishlistStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type WishlistItem = {
  id: number
  nombre: string
  precio: number
  imagen: string
  categoria: string
  descripcion: string
  descuento: number
  stock: number
}

interface WishlistStore {
  items: WishlistItem[]
  toggleItem: (item: WishlistItem) => void
  removeItem: (id: number) => void
  hasItem: (id: number) => boolean
  clearWishlist: () => void
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      toggleItem: (item) => {
        const currentItems = get().items
        const exists = currentItems.some((i) => i.id === item.id)
        
        if (exists) {
          set({
            items: currentItems.filter((i) => i.id !== item.id),
          })
        } else {
          set({ items: [...currentItems, item] })
        }
      },
      
      removeItem: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) })
      },
      
      hasItem: (id) => {
        return get().items.some((i) => i.id === id)
      },
      
      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: 'wishlist-storage',
    }
  )
)
