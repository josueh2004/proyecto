// 📁 app/admin/clientes/editar/[id]/page.tsx
import { supabase } from '@/lib/supabaseClient'
import { notFound, redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

// Componente de servidor (sin 'use client')
export default async function EditarClientePage({ params }: PageProps) {
  // Obtener el ID (desempaquetar la promesa)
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
      nombre: formData.get('nombre'),
      rfc: formData.get('rfc') || null,
      direccion: formData.get('direccion') || null,
      telefono: formData.get('telefono') || null,
      idperfil: parseInt(formData.get('idperfil') as string),
      updated_at: new Date().toISOString()
    }

    const { error } = await supabase
      .from('clientes')
      .update(updates)
      .eq('id', id)

    if (error) {
      console.error('Error:', error)
    } else {
      redirect('/admin/clientes')
    }
  }

  // Obtener lista de perfiles/roles
  const { data: perfiles } = await supabase
    .from('perfiles')
    .select('id, nombre')
    .order('id')

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">✏️ Editar Cliente</h1>

      <form action={actualizarCliente} className="bg-white rounded-xl p-6 shadow space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre completo</label>
          <input
            type="text"
            name="nombre"
            defaultValue={cliente.nombre}
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            name="email"
            defaultValue={cliente.email}
            disabled
            className="w-full border rounded-lg px-3 py-2 bg-gray-100 text-gray-500"
          />
          <p className="text-xs text-gray-400 mt-1">El email no se puede modificar</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">RFC</label>
          <input
            type="text"
            name="rfc"
            defaultValue={cliente.rfc || ''}
            maxLength={13}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          <p className="text-xs text-gray-400">Máximo 13 caracteres</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Teléfono</label>
          <input
            type="tel"
            name="telefono"
            defaultValue={cliente.telefono || ''}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Dirección</label>
          <textarea
            name="direccion"
            defaultValue={cliente.direccion || ''}
            rows={2}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Perfil / Rol</label>
          <select
            name="idperfil"
            defaultValue={cliente.idperfil}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            {perfiles?.map((perfil) => (
              <option key={perfil.id} value={perfil.id}>
                {perfil.nombre}
              </option>
            ))}
            {/* Opciones por defecto si no hay tabla perfiles */}
            <option value="1">Administrador</option>
            <option value="2">Vendedor</option>
            <option value="3">Supervisor</option>
            <option value="4">Cliente</option>
          </select>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            className="bg-rose-500 text-white px-6 py-2 rounded-full hover:bg-rose-600"
          >
            Actualizar Cliente
          </button>
          <a
            href="/admin/clientes"
            className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full hover:bg-gray-400 text-center"
          >
            Cancelar
          </a>
        </div>
      </form>
    </div>
  )
}