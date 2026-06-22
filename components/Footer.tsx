import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto">
      {/* Sección principal */}
      <div className="container mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Marca */}
          <div className="md:col-span-1">
            <Link href="/" className="text-2xl font-black text-white flex items-center gap-2 mb-4 hover:scale-105 transition-transform w-fit">
              <span className="text-3xl">🎈</span>
              <span className="bg-gradient-to-r from-rose-400 to-pink-400 bg-clip-text text-transparent">Juguetería Feliz</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">
              Los mejores juguetes para llenar de sonrisas, magia y diversión las aventuras de tus pequeños.
            </p>
          </div>

          {/* Navegación */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Navegación</h4>
            <ul className="space-y-2.5">
              <li><Link href="/" className="text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium">Inicio</Link></li>
              <li><Link href="/productos/ninos" className="text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium">🧸 Juguetes para Niños</Link></li>
              <li><Link href="/productos/ninas" className="text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium">🎀 Juguetes para Niñas</Link></li>
              <li><Link href="/acerca" className="text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium">📖 Acerca de</Link></li>
            </ul>
          </div>

          {/* Mi Cuenta */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Mi Cuenta</h4>
            <ul className="space-y-2.5">
              <li><Link href="/login" className="text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium">Iniciar Sesión</Link></li>
              <li><Link href="/register" className="text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium">Registrarse</Link></li>
              <li><Link href="/carrito" className="text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium">🛒 Mi Carrito</Link></li>
              <li><Link href="/facturas" className="text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium">🧾 Mis Facturas</Link></li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Contacto</h4>
            <ul className="space-y-2.5 text-sm text-slate-400 font-medium">
              <li className="flex items-center gap-2">📍 Av. Principal #123, Col. Centro</li>
              <li className="flex items-center gap-2">📞 (555) 123-4567</li>
              <li className="flex items-center gap-2">✉️ contacto@jugueteriafeliz.com</li>
              <li className="flex items-center gap-2">🕐 Lun–Sáb: 9:00 AM – 8:00 PM</li>
            </ul>
          </div>

        </div>
      </div>

      {/* Línea divisoria y copyright */}
      <div className="border-t border-slate-800">
        <div className="container mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-xs font-medium">
            © {new Date().getFullYear()} Juguetería Feliz. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-6 text-xs text-slate-500 font-medium">
            <span>Hecho con 💖 para los niños del mundo</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
