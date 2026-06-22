'use client'

import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination, Navigation } from 'swiper/modules'
import Link from 'next/link'

import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'

interface Producto {
  id: number
  nombre: string
  descripcion: string
  precio: number
  imagen: string
  descuento: number
  categoria: string
}

export default function CarruselPromociones({ productos }: { productos: Producto[] }) {
  const productosConDescuento = productos.map(p => ({
    ...p,
    precio_con_descuento: p.descuento > 0 ? p.precio * (100 - p.descuento) / 100 : p.precio
  }))

  return (
    <div className="relative mb-8 max-w-5xl mx-auto">
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        loop={true}
        pagination={{ clickable: true }}
        navigation={true}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        className="rounded-3xl overflow-hidden shadow-xl border border-rose-100/50"
        style={{ height: '380px' }}
      >
        {productosConDescuento.map((producto) => (
          <SwiperSlide key={producto.id}>
            <div className="flex h-full bg-gradient-to-br from-white via-white to-rose-50/20">
              
              {/* Columna izquierda - Texto */}
              <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
                <span className="bg-rose-500 text-white px-3.5 py-1 rounded-full text-xs font-black tracking-wider uppercase inline-block w-fit mb-4 shadow-sm shadow-rose-200">
                  Oferta {producto.descuento}% Descuento
                </span>
                
                <h2 className="text-slate-800 font-extrabold text-2xl md:text-4xl mb-2 line-clamp-2 leading-tight">
                  {producto.nombre}
                </h2>
                
                <p className="text-slate-500 text-sm md:text-base mb-6 line-clamp-2 leading-relaxed font-medium">
                  {producto.descripcion}
                </p>
                
                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-3xl md:text-4xl font-black text-rose-500">
                    ${producto.precio_con_descuento?.toFixed(2)}
                  </span>
                  <span className="text-sm text-slate-400 line-through font-bold">
                    ${producto.precio.toFixed(2)}
                  </span>
                </div>
                
                <Link
                  href={`/productos/${producto.categoria === 'niño' ? 'ninos' : 'ninas'}`}
                  className="bg-rose-500 text-white px-7 py-3 rounded-full font-bold text-sm hover:bg-rose-600 transition-all shadow-md shadow-rose-200 hover:shadow-lg hover:shadow-rose-300 w-fit active:scale-95"
                >
                  ¡Comprar ahora! →
                </Link>
              </div>

              {/* Columna derecha - Imagen */}
              <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-tr from-rose-50/10 to-white relative">
                <img
                  src={producto.imagen || 'https://placehold.co/400x400/FF6B6B/white?text=Juguete'}
                  alt={producto.nombre}
                  className="w-full h-full object-contain max-h-[280px] hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}