// 📁 app/vendedor/clientes/crear/page.tsx
import { supabase } from '@/lib/supabaseClient'
import { redirect } from 'next/navigation'

export default async function VendedorCrearClientePage() {
  
  async function registrarCliente(formData: FormData) {
    'use server'

    const newClient = {
      nombre: formData.get('nombre') as string,
      email: formData.get('email') as string,
      rfc: (formData.get('rfc') as string) || null,
      direccion: (formData.get('direccion') as string) || null,
      telefono: (formData.get('telefono') as string) || null,
      idperfil: 4, // Siempre Rol Cliente (4) para registros desde el Vendedor
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    const { error } = await supabase
      .from('clientes')
      .insert([newClient])

    if (error) {
      console.error('Error creating client:', error)
    }
    
    redirect('/vendedor/clientes')
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800">➕ Registrar Nuevo Cliente</h1>
          <p className="text-slate-500 text-sm mt-0.5">Captura los datos fiscales y de envío para el nuevo cliente.</p>
        </div>

        <form action={registrarCliente} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Nombre completo *</label>
            <input
              type="text"
              name="nombre"
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="Ej. Juan Pérez"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Email *</label>
            <input
              type="email"
              name="email"
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="juan.perez@example.com"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">RFC</label>
              <input
                type="text"
                name="rfc"
                maxLength={13}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Opcional (13 caracteres)"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Teléfono</label>
              <input
                type="tel"
                name="telefono"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Ej. 5512345678"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Dirección completa</label>
            <textarea
              name="direccion"
              rows={3}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="Calle, Número, Colonia, CP, Municipio, Estado"
            />
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-6 py-3 rounded-xl shadow-md shadow-rose-100 hover:shadow-lg transition-all duration-150 cursor-pointer"
            >
              Guardar Cliente
            </button>
            <a
              href="/vendedor/clientes"
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-6 py-3 rounded-xl transition text-center"
            >
              Cancelar
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}
