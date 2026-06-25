'use client'

import { useCartStore } from '@/store/cartStore'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function CarritoPage() {
  const { items, updateQuantity, removeItem, clearCart, getTotal, getTotalItems } = useCartStore()
  const total = getTotal()
  const totalItems = getTotalItems()

  // Estado local para las cantidades escritas por el usuario en cada producto
  const [quantities, setQuantities] = useState<Record<number, number>>({})

  // Inicializar cantidades desde el carrito
  useEffect(() => {
    const initialQuantities: Record<number, number> = {}
    items.forEach((item) => {
      initialQuantities[item.id] = item.cantidad
    })
    setQuantities(initialQuantities)
  }, [items])

  const handleQuantityChange = (id: number, val: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: val,
    }))
  }

  const handleSyncQuantity = (id: number) => {
    const qty = quantities[id]
    if (qty !== undefined) {
      updateQuantity(id, qty)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto p-6 max-w-7xl py-16 animate-fade-in">
        {/* Barra de progreso de pasos */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="flex items-center justify-between relative">
            {/* Línea de fondo */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 rounded -z-10" />

            {/* Paso 1: Carrito (Activo) */}
            <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-extrabold shadow-md shadow-blue-100 ring-4 ring-white">
                1
              </div>
              <span className="text-sm font-bold text-blue-600">1. Carrito</span>
            </div>

            {/* Paso 2: Facturación */}
            <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
              <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-200 text-slate-400 flex items-center justify-center font-extrabold ring-4 ring-white">
                2
              </div>
              <span className="text-sm font-semibold text-slate-400">2. Facturación</span>
            </div>

            {/* Paso 3: Confirmación */}
            <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
              <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-200 text-slate-400 flex items-center justify-center font-extrabold ring-4 ring-white">
                3
              </div>
              <span className="text-sm font-semibold text-slate-400">3. Confirmación</span>
            </div>
          </div>
        </div>

        <div className="text-center bg-white rounded-3xl p-12 shadow-sm border border-slate-100 max-w-md mx-auto space-y-6">
          <div className="text-7xl animate-float">🛒</div>
          <h2 className="text-2xl font-black text-slate-800">Tu carrito está vacío</h2>
          <p className="text-slate-500 font-medium">Agrega juguetes divertidos a tu carrito para comenzar a comprar.</p>
          <Link 
            href="/" 
            className="inline-block bg-rose-500 hover:bg-rose-600 text-white font-extrabold px-8 py-3.5 rounded-full shadow-lg shadow-rose-100 hover:shadow-xl hover:shadow-rose-200 transition-all duration-200"
          >
            🛍️ Volver a la Tienda
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl py-12 animate-fade-in">
      {/* Barra de progreso de pasos */}
      <div className="max-w-3xl mx-auto mb-16">
        <div className="flex items-center justify-between relative">
          {/* Línea de fondo */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 rounded -z-10" />

          {/* Paso 1: Carrito (Activo) */}
          <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-extrabold shadow-md shadow-blue-100 ring-4 ring-white">
              1
            </div>
            <span className="text-sm font-bold text-blue-600">1. Carrito</span>
          </div>

          {/* Paso 2: Facturación */}
          <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
            <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-200 text-slate-400 flex items-center justify-center font-extrabold ring-4 ring-white">
              2
            </div>
            <span className="text-sm font-semibold text-slate-400">2. Facturación</span>
          </div>

          {/* Paso 3: Confirmación */}
          <div className="flex flex-col items-center gap-2 bg-slate-50 px-4">
            <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-200 text-slate-400 flex items-center justify-center font-extrabold ring-4 ring-white">
              3
            </div>
            <span className="text-sm font-semibold text-slate-400">3. Confirmación</span>
          </div>
        </div>
      </div>

      {/* Grid de Dos Columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Columna Izquierda: Productos */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div 
              key={item.id} 
              className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6 transition-all hover:shadow-md hover:border-slate-200/80"
            >
              {/* Imagen y Nombre */}
              <div className="flex items-center gap-6 flex-1 w-full sm:w-auto">
                <div className="relative w-24 h-24 bg-rose-50/30 rounded-2xl overflow-hidden flex items-center justify-center p-2 flex-shrink-0">
                  <img 
                    src={item.imagen || 'https://placehold.co/100x100/FF6B6B/white?text=Juguete'} 
                    alt={item.nombre} 
                    className="w-full h-full object-contain hover:scale-105 transition duration-300" 
                  />
                </div>
                <div className="space-y-2">
                  <h3 className="font-extrabold text-slate-800 text-lg leading-snug">{item.nombre}</h3>
                  <span className="inline-block text-xs bg-slate-100 text-slate-500 font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                    Categoría: {item.categoria || 'Juguete'}
                  </span>
                </div>
              </div>

              {/* Precio, Cantidad, Subtotal y Eliminar */}
              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                
                {/* Precio Unitario */}
                <span className="font-bold text-slate-600 text-base">
                  ${item.precio.toFixed(2)}
                </span>

                {/* Control de Cantidad Estilo Laravel */}
                <div className="flex items-center gap-2">
                  <input 
                    type="number" 
                    min="1"
                    value={quantities[item.id] !== undefined ? quantities[item.id] : item.cantidad}
                    onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                    className="w-12 text-center border border-slate-200 rounded-xl py-2 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 bg-slate-50"
                  />
                  <button 
                    onClick={() => handleSyncQuantity(item.id)}
                    title="Actualizar Cantidad"
                    className="p-2 border border-slate-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 text-blue-500 hover:text-blue-600 transition-all cursor-pointer flex items-center justify-center bg-white"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                    </svg>
                  </button>
                </div>

                {/* Subtotal */}
                <span className="font-extrabold text-slate-800 text-lg w-20 text-right">
                  ${(item.precio * item.cantidad).toFixed(2)}
                </span>

                {/* Eliminar */}
                <button 
                  onClick={() => removeItem(item.id)} 
                  className="text-slate-400 hover:text-rose-500 p-2 hover:bg-rose-50 rounded-xl transition duration-150 cursor-pointer"
                  title="Eliminar juguete"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                </button>

              </div>
            </div>
          ))}
        </div>

        {/* Columna Derecha: Resumen de Compra */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 space-y-6">
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-4">
              <span>📋</span> Resumen de Compra
            </h2>

            {/* Detalles */}
            <div className="space-y-4 font-semibold">
              <div className="flex justify-between text-slate-500 text-sm">
                <span>Subtotal ({totalItems} {totalItems === 1 ? 'juguete' : 'juguetes'})</span>
                <span className="text-slate-800">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-sm">
                <span>Envío</span>
                <span className="text-emerald-600 font-extrabold flex items-center gap-1">
                  ¡Gratis! 🚚
                </span>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Total Estimado */}
            <div className="flex justify-between items-baseline pt-2">
              <span className="text-slate-800 font-extrabold text-base">Total estimado:</span>
              <span className="text-3xl font-black text-emerald-600 font-sans">
                ${total.toFixed(2)}
              </span>
            </div>

            {/* Acciones */}
            <div className="space-y-3 pt-4">
              {/* Botón A Facturación */}
              <Link 
                href="/checkout" 
                className="w-full bg-rose-400 hover:bg-rose-500 text-white font-extrabold py-4 px-6 rounded-3xl shadow-lg shadow-rose-100 hover:shadow-xl hover:shadow-rose-200 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-center text-base"
              >
                <span>✅</span> Proceder a la Facturación
              </Link>

              {/* Botón Seguir Comprando */}
              <Link 
                href="/" 
                className="w-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 font-extrabold py-3.5 px-6 rounded-3xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-center text-sm bg-white"
              >
                <span>🏠</span> Seguir Comprando
              </Link>

              {/* Botón Vaciar Carrito */}
              <button 
                onClick={() => {
                  if (confirm('¿Estás seguro de que deseas vaciar por completo tu carrito?')) {
                    clearCart()
                  }
                }}
                className="w-full text-rose-500 hover:text-rose-600 font-extrabold py-2 flex items-center justify-center gap-2 text-sm hover:underline cursor-pointer bg-transparent"
              >
                <span>🗑️</span> Vaciar Carrito
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}