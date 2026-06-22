'use client'

import { useCartStore } from '@/store/cartStore'
import Link from 'next/link'

export default function CarritoPage() {
  const { items, updateQuantity, removeItem, clearCart, getTotal, getTotalItems } = useCartStore()
  const total = getTotal()
  const totalItems = getTotalItems()

  if (items.length === 0) {
    return (
      <div className="container mx-auto p-4 text-center">
        <h1 className="text-3xl font-bold text-rose-500 my-8">🛒 Carrito de Compras</h1>
        <div className="bg-white rounded-xl p-8 shadow max-w-md mx-auto">
          <p className="text-gray-500 mb-4">Tu carrito está vacío</p>
          <Link href="/" className="bg-rose-500 text-white px-6 py-2 rounded-full inline-block">
            Seguir comprando
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-center text-rose-500 my-8">🛒 Carrito de Compras</h1>
      
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Producto</th>
              <th className="p-3 text-left">Precio</th>
              <th className="p-3 text-left">Cantidad</th>
              <th className="p-3 text-left">Subtotal</th>
              <th className="p-3 text-left"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="p-3">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 bg-gray-100 rounded overflow-hidden">
                      <img 
                        src={item.imagen || 'https://placehold.co/100x100/FF6B6B/white?text=Juguete'} 
                        alt={item.nombre} 
                        className="w-full h-full object-contain" 
                      />
                    </div>
                    <span className="font-semibold">{item.nombre}</span>
                  </div>
                </td>
                <td className="p-3">${item.precio.toFixed(2)}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => updateQuantity(item.id, item.cantidad - 1)}
                      className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span className="w-8 text-center">{item.cantidad}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.cantidad + 1)}
                      className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="p-3 font-semibold">${(item.precio * item.cantidad).toFixed(2)}</td>
                <td className="p-3">
                  <button onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700">
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 bg-white rounded-xl p-6 shadow max-w-md ml-auto">
        <div className="flex justify-between text-lg font-semibold mb-4">
          <span>Total ({totalItems} productos):</span>
          <span className="text-rose-500 text-2xl">${total.toFixed(2)}</span>
        </div>
        <div className="flex gap-4">
          <button onClick={() => clearCart()} className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-full hover:bg-gray-400">
            Vaciar carrito
          </button>
          <Link href="/checkout" className="flex-1 bg-rose-500 text-white py-2 rounded-full text-center hover:bg-rose-600">
            Proceder al pago
          </Link>
        </div>
        <div className="text-center mt-4">
          <Link href="/" className="text-rose-500 hover:underline">← Seguir comprando</Link>
        </div>
      </div>
    </div>
  )
}