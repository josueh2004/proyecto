// components/ProductosClient.tsx
'use client'

import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'

type Producto = {
  id: number
  nombre: string
  descripcion: string
  precio: number
  imagen: string
  categoria: string
  descuento: number
  stock: number
}

function ProductCard({ producto, esNinos }: { producto: Producto; esNinos: boolean }) {
  const addItem = useCartStore((state) => state.addItem)
  const toggleItem = useWishlistStore((state) => state.toggleItem)
  const isWishlisted = useWishlistStore((state) => state.items.some((i) => i.id === producto.id))
  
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
    } 
    else if (numero < 1) {
      setCantidadReal(1)
      setValorInput('1')
      setError('')
    } 
    else {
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
    } 
    else if (numero > producto.stock) {
      setCantidadReal(producto.stock)
      setValorInput(producto.stock.toString())
      setError(`❌ Máximo disponible: ${producto.stock} unidades`)
    }
  }

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select()
  }

  const incrementar = () => {
    if (cantidadReal < producto.stock) {
      const nuevaCantidad = cantidadReal + 1
      setCantidadReal(nuevaCantidad)
      setError('')
    } else {
      setError(`❌ Máximo disponible: ${producto.stock} unidades`)
      setTimeout(() => setError(''), 2000)
    }
  }

  const decrementar = () => {
    if (cantidadReal > 1) {
      const nuevaCantidad = cantidadReal - 1
      setCantidadReal(nuevaCantidad)
      setError('')
    }
  }

  // 🔥 PRECIO CON DESCUENTO - ya calculado
  const precioConDescuento = producto.descuento > 0 
    ? producto.precio * (100 - producto.descuento) / 100 
    : producto.precio
  
  const ahorro = producto.descuento > 0 ? producto.precio - precioConDescuento : 0

  // 🔥 HANDLE ADD TO CART - CORREGIDO usando precioConDescuento
  const handleAddToCart = () => {
    if (producto.stock <= 0) {
      setError('❌ Producto agotado')
      setTimeout(() => setError(''), 2000)
      return
    }
    
    if (cantidadReal > producto.stock) {
      setError(`❌ Solo hay ${producto.stock} unidades disponibles`)
      setTimeout(() => setError(''), 2000)
      return
    }
    
    // ✅ Usar el precio con descuento
    addItem({
      id: producto.id,
      nombre: producto.nombre,
      precio: precioConDescuento,  // ← CORREGIDO
      cantidad: cantidadReal,
      imagen: producto.imagen || '',
      categoria: producto.categoria
    })
    
    setError('✅ Producto agregado al carrito')
    setTimeout(() => setError(''), 2000)
  }

  return (
    <div className="group relative bg-white border border-slate-100 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:border-slate-200/50 transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between h-full">
      <div>
        {/* Contenedor de Imagen */}
        <div className="relative w-full h-48 bg-slate-50 rounded-2xl overflow-hidden mb-4 flex items-center justify-center p-3 border border-slate-100/30">
          <img 
            src={producto.imagen || `https://placehold.co/400x400/${esNinos ? '4ECDC4' : 'FF85A1'}/white?text=Juguete`} 
            alt={producto.nombre}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
          />
          {/* Botón Favoritos (Corazón) */}
          <button
            onClick={(e) => {
              e.preventDefault()
              toggleItem({
                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.imagen || '',
                categoria: producto.categoria,
                descripcion: producto.descripcion || '',
                descuento: producto.descuento || 0,
                stock: producto.stock || 0
              })
            }}
            className="absolute top-3 left-3 bg-white/95 hover:bg-white text-rose-500 hover:scale-110 p-2.5 rounded-full shadow-md transition-all duration-200 cursor-pointer z-10 flex items-center justify-center"
            title={isWishlisted ? "Quitar de favoritos" : "Guardar en favoritos"}
          >
            {isWishlisted ? (
              <span className="text-base select-none">❤️</span>
            ) : (
              <span className="text-base select-none">🤍</span>
            )}
          </button>
          
          {producto.descuento > 0 && (
            <div className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
              -{producto.descuento}% OFF
            </div>
          )}
        </div>

        {/* Título y descripción */}
        <h2 className="text-lg font-bold text-slate-800 line-clamp-1 mb-1 group-hover:text-rose-500 transition-colors" title={producto.nombre}>
          {producto.nombre}
        </h2>
        <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed mb-4">
          {producto.descripcion}
        </p>
      </div>

      <div>
        {/* Precios */}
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
        
        {/* Stock */}
        <div className="flex items-center gap-1.5 mb-4">
          <span className={`w-2 h-2 rounded-full ${
            producto.stock === 0 
              ? 'bg-red-400' 
              : producto.stock <= 3 
                ? 'bg-amber-400 animate-pulse' 
                : 'bg-emerald-400'
          }`} />
          <span className={`text-xs font-bold ${
            producto.stock === 0 
              ? 'text-red-500' 
              : producto.stock <= 3 
                ? 'text-amber-600' 
                : 'text-slate-500'
          }`}>
            {producto.stock === 0 
              ? 'Agotado' 
              : `Stock: ${producto.stock} ${producto.stock === 1 ? 'unidad' : 'unidades'}`}
          </span>
        </div>
        
        {/* Controles de Compra */}
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-1.5 border border-slate-100">
            <button
              onClick={decrementar}
              disabled={producto.stock === 0 || cantidadReal <= 1}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed shadow-sm border border-slate-200/40 cursor-pointer font-bold"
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
              onFocus={handleFocus}
              disabled={producto.stock === 0}
              className="w-12 text-center bg-transparent border-none text-slate-800 font-extrabold text-sm focus:outline-none disabled:opacity-40"
            />
            
            <button
              onClick={incrementar}
              disabled={producto.stock === 0 || cantidadReal >= producto.stock}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed shadow-sm border border-slate-200/40 cursor-pointer font-bold"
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
                : 'bg-rose-500 text-white hover:bg-rose-600 shadow-md shadow-rose-200 hover:shadow-lg hover:shadow-rose-300 active:scale-[0.98]'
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

// ============================================
// PRODUCTOS CLIENT CON BOTÓN VOLVER AL INICIO
// ============================================

export default function ProductosClient({ 
  productos, 
  titulo, 
  esNinos 
}: { 
  productos: Producto[]; 
  titulo: string; 
  esNinos: boolean 
}) {
  if (productos.length === 0) {
    return (
      <div className="container mx-auto p-4 text-center">
        <Link href="/" className="inline-block bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-full mb-4 transition">
          ← Volver al inicio
        </Link>
        <h1 className="text-3xl font-bold text-rose-500 my-8">{titulo}</h1>
        <p className="text-gray-500">No hay productos en esta categoría aún.</p>
        <Link href="/" className="mt-4 inline-block bg-rose-500 text-white px-6 py-2 rounded-full transition">
          Volver al inicio
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4">


      <h1 className="text-3xl font-bold text-center text-rose-500 my-8">{titulo}</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {productos.map((producto) => (
          <ProductCard key={producto.id} producto={producto} esNinos={esNinos} />
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 rounded-full transition shadow-md"
        >
          🏠 Volver al inicio
        </Link>
      </div>
    </div>
  )
}