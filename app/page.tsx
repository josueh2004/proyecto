// 📁 app/page.tsx
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import CarruselPromociones from '@/components/CarruselPromociones'

async function getPromociones() {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .eq('en_promocion', true)
    .limit(5)

  if (error) return []
  return data
}

export default async function Home() {
  const promociones = await getPromociones()

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl animate-fade-in">
      {/* Sección Hero / Bienvenida */}
      <div className="text-center mb-16 relative">
        <div className="absolute inset-0 -top-8 bg-gradient-to-r from-rose-100/30 via-transparent to-pink-100/30 blur-3xl rounded-full -z-10" />
        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-4 select-none">
          <span className="inline-block animate-float">🎈</span>
          <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 bg-clip-text text-transparent px-2">Juguetería Feliz</span>
          <span className="inline-block animate-float" style={{ animationDelay: '0.5s' }}>🎈</span>
        </h1>
        <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
          Los mejores juguetes para llenar de sonrisas, magia y diversión las aventuras de tus pequeños.
        </p>
      </div>

      {/* 🔥 Carrusel de promociones - Solo mostrar si hay productos */}
      {promociones.length > 0 && (
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-6 px-2">
            <span className="text-2xl animate-pulse">🔥</span>
            <h2 className="text-2xl font-extrabold text-slate-800">Super Ofertas del Día</h2>
          </div>
          <CarruselPromociones productos={promociones} />
        </div>
      )}

      {/* Tarjetas de categorías */}
      <div className="mt-12">
        <div className="flex items-center gap-3 mb-8 px-2 justify-center md:justify-start">
          <span className="text-2xl">🎯</span>
          <h2 className="text-2xl font-extrabold text-slate-800">Explora por Categorías</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <Link 
            href="/productos/ninos" 
            className="group relative bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-3xl p-10 text-center text-white overflow-hidden shadow-xl shadow-blue-100 hover:shadow-2xl hover:shadow-blue-200 transition-all duration-300 transform hover:-translate-y-2"
          >
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="text-7xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block animate-float">🧸</div>
            <h3 className="text-3xl font-extrabold tracking-tight mb-2">Juguetes para Niños</h3>
            <p className="mt-2 text-sky-100 opacity-90 max-w-sm mx-auto font-medium">Carritos, pelotas, superhéroes y un sinfín de grandes aventuras por descubrir.</p>
            <span className="inline-flex items-center gap-2 mt-8 bg-white text-blue-600 font-bold px-8 py-3.5 rounded-full shadow-lg group-hover:bg-slate-50 transition-all group-hover:scale-105">
              Ver juguetes de niños <span className="group-hover:translate-x-1 transition-transform">→</span>
            </span>
          </Link>

          <Link 
            href="/productos/ninas" 
            className="group relative bg-gradient-to-br from-pink-400 via-rose-500 to-purple-600 rounded-3xl p-10 text-center text-white overflow-hidden shadow-xl shadow-pink-100 hover:shadow-2xl hover:shadow-pink-200 transition-all duration-300 transform hover:-translate-y-2"
          >
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="text-7xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block animate-float" style={{ animationDelay: '0.5s' }}>🎀</div>
            <h3 className="text-3xl font-extrabold tracking-tight mb-2">Juguetes para Niñas</h3>
            <p className="mt-2 text-pink-100 opacity-90 max-w-sm mx-auto font-medium">Muñecas, casitas, juegos creativos y toda la magia para inventar historias increíbles.</p>
            <span className="inline-flex items-center gap-2 mt-8 bg-white text-rose-600 font-bold px-8 py-3.5 rounded-full shadow-lg group-hover:bg-slate-50 transition-all group-hover:scale-105">
              Ver juguetes de niñas <span className="group-hover:translate-x-1 transition-transform">→</span>
            </span>
          </Link>
        </div>
      </div>
    </div>
  )
}