// 📁 components/Cartlcon.tsx
'use client'

import { useCartStore } from '@/store/cartStore'
import Link from 'next/link'

export default function Cartlcon() {
  // Obtener el total de productos en el carrito
  const totalItems = useCartStore((state) => state.getTotalItems())

  return (
    <Link href="/carrito" className="relative hover:opacity-80">
      <span className="text-xl">🛒</span>
      
      {/* Contador - SOLO si hay productos */}
      {totalItems > 0 && (
        <span className="absolute -top-2 -right-3 bg-yellow-400 text-rose-700 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
          {totalItems}
        </span>
      )}
    </Link>
  )
}