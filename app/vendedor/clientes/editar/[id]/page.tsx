// 📁 app/vendedor/clientes/editar/[id]/page.tsx
import { supabase } from '@/lib/supabaseClient'
import { notFound, redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function VendedorEditarClientePage({ params }: PageProps) {
  const { id } = await params

  // Cargar cliente
  const { data: cliente, error } = await supabase
    .from('clientes')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !cliente) {
    notFound()
  }

  async function actualizarCliente(formData: FormData) {
    'use server'

    const updates = {
      nombre: formData.get('nombre') as string,
      rfc: (formData.get('rfc') as string) || null,
      direccion: (formData.get('direccion') as string) || null,
      telefono: (formData.get('telefono') as string) || null,
      updated_at: new Date().toISOString()
    }

    const { error } = await supabase
      .from('clientes')
      .update(updates)
      .eq('id', id)

    if (error) {
      console.error('Error updating client:', error)
    }
    
    redirect('/vendedor/clientes')
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800">✏️ Editar Cliente</h1>
          <p className="text-slate-500 text-sm mt-0.5">Modifica la información del perfil del cliente.</p>
        </div>

        <form action={actualizarCliente} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Nombre completo *</label>
            <input
              type="text"
              name="nombre"
              defaultValue={cliente.nombre}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              defaultValue={cliente.email}
              disabled
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 text-slate-400 cursor-not-allowed"
            />
            <p className="text-xs text-slate-400 mt-1">El correo electrónico no puede ser modificado por seguridad.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">RFC</label>
              <input
                type="text"
                name="rfc"
                defaultValue={cliente.rfc || ''}
                maxLength={13}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="XAXX010101000"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Teléfono</label>
              <input
                type="tel"
                name="telefono"
                defaultValue={cliente.telefono || ''}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Ej. 5512345678"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Dirección completa</label>
            <textarea
              name="direccion"
              defaultValue={cliente.direccion || ''}
              rows={3}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-6 py-3 rounded-xl shadow-md shadow-rose-100 hover:shadow-lg transition-all duration-150 cursor-pointer"
            >
              Guardar Cambios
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
