// 📁 app/favoritos/page.tsx
'use client'

import { useWishlistStore, WishlistItem } from '@/store/wishlistStore'
import { useCartStore } from '@/store/cartStore'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'

function FavoriteProductCard({ producto }: { producto: WishlistItem }) {
  const addItem = useCartStore((state) => state.addItem)
  const toggleItem = useWishlistStore((state) => state.toggleItem)
  
  const [cantidadReal, setCantidadReal] = useState(1)
  const [valorInput, setValorInput] = useState('1')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setValorInput(cantidadReal.toString())
  }, [cantidadReal])

  const handleCantidadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nuevoValor = e.target.value
    setValorInput(nuevoValor)
    
    if (nuevoValor === '') {
      setError('')
      return
    }
    
    const numero = parseInt(nuevoValor)
    if (isNaN(numero)) return
    
    if (numero > producto.stock) {
      setCantidadReal(producto.stock)
      setValorInput(producto.stock.toString())
      setError(`❌ Máximo disponible: ${producto.stock} unidades`)
      setTimeout(() => setError(''), 2000)
    } else if (numero < 1) {
      setCantidadReal(1)
      setValorInput('1')
      setError('')
    } else {
      setCantidadReal(numero)
      setError('')
    }
  }

  const handleBlur = () => {
    if (valorInput === '') {
      setCantidadReal(1)
      setValorInput('1')
      return
    }
    const numero = parseInt(valorInput)
    if (isNaN(numero) || numero < 1) {
      setCantidadReal(1)
      setValorInput('1')
    } else if (numero > producto.stock) {
      setCantidadReal(producto.stock)
      setValorInput(producto.stock.toString())
      setError(`❌ Máximo disponible: ${producto.stock} unidades`)
    }
  }

  const precioConDescuento = producto.descuento > 0 
    ? producto.precio * (100 - producto.descuento) / 100 
    : producto.precio

  const ahorro = producto.descuento > 0 ? producto.precio - precioConDescuento : 0

  const handleAddToCart = () => {
    if (producto.stock <= 0) {
      setError('❌ Producto agotado')
      setTimeout(() => setError(''), 2000)
      return
    }
    
    addItem({
      id: producto.id,
      nombre: producto.nombre,
      precio: precioConDescuento,
      cantidad: cantidadReal,
      imagen: producto.imagen || '',
      categoria: producto.categoria
    })
    
    setError('✅ Agregado al carrito')
    setTimeout(() => setError(''), 2000)
  }

  const esNinos = producto.categoria === 'niño'

  return (
    <div className="group relative bg-white border border-slate-100 rounded-3xl p-5 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between h-full">
      <div>
        <div className="relative w-full h-48 bg-slate-50 rounded-2xl overflow-hidden mb-4 flex items-center justify-center p-3 border border-slate-100/30">
          <img 
            src={producto.imagen || `https://placehold.co/400x400/${esNinos ? '4ECDC4' : 'FF85A1'}/white?text=Juguete`} 
            alt={producto.nombre}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
          />
          <button
            onClick={() => toggleItem(producto)}
            className="absolute top-3 left-3 bg-white/95 text-rose-500 hover:scale-110 p-2.5 rounded-full shadow-md transition-all duration-200 cursor-pointer z-10 flex items-center justify-center"
            title="Quitar de favoritos"
          >
            <span className="text-base select-none">❤️</span>
          </button>
          {producto.descuento > 0 && (
            <div className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
              -{producto.descuento}% OFF
            </div>
          )}
        </div>

        <h2 className="text-lg font-bold text-slate-800 line-clamp-1 mb-1 group-hover:text-rose-500 transition-colors">
          {producto.nombre}
        </h2>
        <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed mb-4">
          {producto.descripcion}
        </p>
      </div>

      <div>
        <div className="flex flex-col mb-3">
          {producto.descuento > 0 ? (
            <div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400 line-through text-xs font-semibold">${producto.precio.toFixed(2)}</span>
                <span className="text-rose-500 font-extrabold text-xl">${precioConDescuento.toFixed(2)}</span>
              </div>
              <div className="text-emerald-600 text-[10px] font-bold mt-0.5">
                💵 Ahorras: ${ahorro.toFixed(2)}
              </div>
            </div>
          ) : (
            <span className="text-rose-500 font-extrabold text-xl">${producto.precio.toFixed(2)}</span>
          )}
        </div>
        
        <div className="flex items-center gap-1.5 mb-4">
          <span className={`w-2 h-2 rounded-full ${
            producto.stock === 0 ? 'bg-red-400' : producto.stock <= 3 ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
          }`} />
          <span className={`text-xs font-bold ${
            producto.stock === 0 ? 'text-red-500' : producto.stock <= 3 ? 'text-amber-600' : 'text-slate-500'
          }`}>
            {producto.stock === 0 ? 'Agotado' : `Stock: ${producto.stock}`}
          </span>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-1.5 border border-slate-100">
            <button
              onClick={() => cantidadReal > 1 && setCantidadReal(cantidadReal - 1)}
              disabled={producto.stock === 0 || cantidadReal <= 1}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-30 shadow-sm border border-slate-200/40 cursor-pointer font-bold"
            >
              -
            </button>
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              value={valorInput}
              onChange={handleCantidadChange}
              onBlur={handleBlur}
              disabled={producto.stock === 0}
              className="w-12 text-center bg-transparent border-none text-slate-800 font-extrabold text-sm focus:outline-none disabled:opacity-40"
            />
            <button
              onClick={() => cantidadReal < producto.stock && setCantidadReal(cantidadReal + 1)}
              disabled={producto.stock === 0 || cantidadReal >= producto.stock}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-30 shadow-sm border border-slate-200/40 cursor-pointer font-bold"
            >
              +
            </button>
          </div>
          
          <button
            onClick={handleAddToCart}
            disabled={producto.stock === 0}
            className={`w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all duration-300 cursor-pointer ${
              producto.stock === 0 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200/20' 
                : 'bg-rose-500 text-white hover:bg-rose-600 shadow-md shadow-rose-200 hover:shadow-lg'
            }`}
          >
            {producto.stock === 0 ? '❌ Agotado' : '🛒 Agregar al carrito'}
          </button>
          
          {error && (
            <p className={`text-xs mt-1 text-center font-bold animate-pulse ${
              error.includes('✅') ? 'text-emerald-600' : 'text-rose-500'
            }`}>
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function WishlistPage() {
  const items = useWishlistStore((state) => state.items)
  const clearWishlist = useWishlistStore((state) => state.clearWishlist)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="container mx-auto p-8 max-w-7xl">
        <h1 className="text-3xl font-black text-rose-500 mb-2 text-center">❤️ Mis Juguetes Favoritos</h1>
        <div className="text-center py-20 text-slate-400 font-medium animate-pulse">
          Cargando favoritos...
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent">
            ❤️ Mis Juguetes Favoritos
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Los juguetes que has guardado para comprar más tarde.
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={clearWishlist}
            className="text-rose-500 border border-rose-200 hover:bg-rose-50 font-bold px-4 py-2 rounded-2xl transition cursor-pointer text-sm"
          >
            🗑️ Limpiar Favoritos
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <FavoriteProductCard key={item.id} producto={item} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-3xl p-16 text-center shadow-sm max-w-2xl mx-auto space-y-6">
          <div className="text-7xl animate-bounce">🧸</div>
          <h2 className="text-2xl font-black text-slate-800">¡Tu lista de favoritos está vacía!</h2>
          <p className="text-slate-500 font-medium leading-relaxed max-w-md mx-auto">
            Explora nuestro catálogo de juguetes y presiona el icono de corazón en tus preferidos para agregarlos aquí.
          </p>
          <div className="flex justify-center gap-4 pt-4">
            <Link 
              href="/productos/ninos"
              className="bg-sky-500 hover:bg-sky-600 text-white font-bold px-6 py-3 rounded-2xl transition shadow-md shadow-sky-100 hover:shadow-lg"
            >
              🧸 Ver Niños
            </Link>
            <Link 
              href="/productos/ninas"
              className="bg-pink-500 hover:bg-pink-600 text-white font-bold px-6 py-3 rounded-2xl transition shadow-md shadow-pink-100 hover:shadow-lg"
            >
              🎀 Ver Niñas
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
