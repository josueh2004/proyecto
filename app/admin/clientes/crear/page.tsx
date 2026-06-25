// 📁 app/admin/clientes/crear/page.tsx
import { supabase } from '@/lib/supabaseClient'
import { redirect } from 'next/navigation'

export default async function CrearClientePage() {
  
  async function registrarCliente(formData: FormData) {
    'use server'

    const newClient = {
      nombre: formData.get('nombre') as string,
      email: formData.get('email') as string,
      rfc: (formData.get('rfc') as string) || null,
      direccion: (formData.get('direccion') as string) || null,
      telefono: (formData.get('telefono') as string) || null,
      idperfil: parseInt(formData.get('idperfil') as string) || 4,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    const { error } = await supabase
      .from('clientes')
      .insert([newClient])

    if (error) {
      console.error('Error creating client:', error)
    }
    
    redirect('/admin/clientes')
  }

  // Obtener lista de perfiles/roles para el combo
  const { data: perfiles } = await supabase
    .from('perfiles')
    .select('id, nombre')
    .order('id')

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">➕ Registrar Nuevo Cliente</h1>

      <form action={registrarCliente} className="bg-white rounded-xl p-6 shadow space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre completo *</label>
          <input
            type="text"
            name="nombre"
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            placeholder="Ej. Juan Pérez"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input
            type="email"
            name="email"
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            placeholder="juan.perez@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">RFC</label>
          <input
            type="text"
            name="rfc"
            maxLength={13}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            placeholder="Opcional (13 caracteres)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Teléfono</label>
          <input
            type="tel"
            name="telefono"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            placeholder="Ej. 5512345678"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Dirección</label>
          <textarea
            name="direccion"
            rows={2}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            placeholder="Dirección completa de envío/facturación"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Perfil / Rol</label>
          <select
            name="idperfil"
            defaultValue="4"
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            {perfiles?.map((perfil) => (
              <option key={perfil.id} value={perfil.id}>
                {perfil.nombre}
              </option>
            ))}
            {/* Opciones fallback */}
            <option value="1">Administrador</option>
            <option value="2">Vendedor</option>
            <option value="3">Supervisor</option>
            <option value="4">Cliente</option>
          </select>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            className="bg-rose-500 text-white px-6 py-2 rounded-full hover:bg-rose-600 font-bold transition"
          >
            Guardar Cliente
          </button>
          <a
            href="/admin/clientes"
            className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full hover:bg-gray-400 text-center font-bold transition"
          >
            Cancelar
          </a>
        </div>
      </form>
    </div>
  )
}