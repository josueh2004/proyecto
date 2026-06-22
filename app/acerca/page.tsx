import Link from 'next/link'

export default function AcercaPage() {
  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl animate-fade-in">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-extrabold text-slate-800 flex items-center gap-2">
          <span>📖</span> Acerca de Nosotros
        </h1>
        <Link 
          href="/" 
          className="bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 px-5 py-2.5 rounded-full font-bold text-sm transition-all border border-slate-200/30 active:scale-95"
        >
          ← Volver al inicio
        </Link>
      </div>

      {/* Hero section de Acerca de */}
      <div className="bg-gradient-to-br from-rose-500 via-pink-500 to-rose-600 rounded-3xl p-8 md:p-12 text-white shadow-xl shadow-rose-100 mb-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-white/5 opacity-20 pointer-events-none" />
        <h2 className="text-3xl md:text-5xl font-black mb-4">🎈 Juguetería Feliz</h2>
        <p className="text-rose-100 font-medium text-base md:text-lg max-w-2xl leading-relaxed">
          Desde hace más de una década, nos dedicamos a llevar sonrisas, color y fantasía a todos los hogares. Nos enorgullece ser el lugar preferido de los niños y de los padres que buscan calidad, seguridad y la máxima diversión en cada juguete.
        </p>
      </div>

      {/* Grid de Misión y Visión */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        {/* Misión */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-lg shadow-slate-100/50">
          <div className="text-4xl mb-4">🎯</div>
          <h3 className="text-xl font-extrabold text-slate-800 mb-3">Nuestra Misión</h3>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed font-medium">
            Proporcionar juguetes innovadores, divertidos y educativos de alta calidad que fomenten la imaginación, el aprendizaje y el sano desarrollo de los niños, garantizando la seguridad de nuestros productos y la total satisfacción de las familias.
          </p>
        </div>

        {/* Visión */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-lg shadow-slate-100/50">
          <div className="text-4xl mb-4">🚀</div>
          <h3 className="text-xl font-extrabold text-slate-800 mb-3">Nuestra Visión</h3>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed font-medium">
            Consolidarnos como la juguetería digital líder y más confiable de la región, destacando por nuestra excelencia en el servicio al cliente, nuestra amplia oferta de productos didácticos y por ser un motor impulsor de felicidad y creatividad infantil.
          </p>
        </div>
      </div>

      {/* Valores */}
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-lg shadow-slate-100/50 mb-10">
        <h3 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
          <span>💖</span> Nuestros Valores
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100/30">
            <div className="text-3xl mb-2">🤝</div>
            <h4 className="font-bold text-slate-800 mb-1 text-sm">Compromiso y Confianza</h4>
            <p className="text-xs text-slate-500">Cuidamos la calidad y seguridad de cada uno de nuestros juguetes.</p>
          </div>
          
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100/30">
            <div className="text-3xl mb-2">💡</div>
            <h4 className="font-bold text-slate-800 mb-1 text-sm">Creatividad y Magia</h4>
            <p className="text-xs text-slate-500">Fomentamos la fantasía e innovación constante en lo que hacemos.</p>
          </div>
          
          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/30">
            <div className="text-3xl mb-2">😊</div>
            <h4 className="font-bold text-slate-800 mb-1 text-sm">Pasión por la Diversión</h4>
            <p className="text-xs text-slate-500">Trabajamos felices para llenar de sonrisas la vida de tus pequeños.</p>
          </div>
        </div>
      </div>

      {/* Footer / Call to action */}
      <div className="text-center">
        <Link 
          href="/" 
          className="bg-rose-500 text-white hover:bg-rose-600 font-bold px-8 py-3.5 rounded-full transition-all shadow-md shadow-rose-200 hover:shadow-lg active:scale-95 inline-block text-sm"
        >
          🎮 Explorar el Catálogo
        </Link>
      </div>
    </div>
  )
}
