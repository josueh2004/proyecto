import { supabase } from '@/lib/supabaseClient'
import { notFound, redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditarProductoPage({ params }: PageProps) {
  const { id } = await params

  const { data: producto, error } = await supabase
    .from('productos')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !producto) {
    notFound()
  }

  async function actualizarProducto(formData: FormData) {
    'use server'

    const updates = {
      nombre: formData.get('nombre'),
      categoria: formData.get('categoria'),
      descripcion: formData.get('descripcion') || null,
      precio: parseFloat(formData.get('precio') as string),
      stock: parseInt(formData.get('stock') as string),
      en_promocion: formData.get('en_promocion') === 'on',
      descuento: parseInt(formData.get('descuento') as string) || 0,
    }

    const { error } = await supabase
      .from('productos')
      .update(updates)
      .eq('id', id)

    if (!error) {
      redirect('/admin/productos')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">✏️ Editar Producto</h1>

      <form action={actualizarProducto} className="bg-white rounded-xl p-6 shadow space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre</label>
          <input
            type="text"
            name="nombre"
            defaultValue={producto.nombre}
            required
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Categoría</label>
          <select
            name="categoria"
            defaultValue={producto.categoria}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="niño">🧸 Niño</option>
            <option value="niña">🎀 Niña</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea
            name="descripcion"
            defaultValue={producto.descripcion || ''}
            rows={3}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Precio</label>
            <input
              type="number"
              step="0.01"
              name="precio"
              defaultValue={producto.precio}
              required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock</label>
            <input
              type="number"
              name="stock"
              defaultValue={producto.stock}
              required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="en_promocion"
              defaultChecked={producto.en_promocion}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">En promoción</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descuento (%)</label>
          <input
            type="number"
            name="descuento"
            defaultValue={producto.descuento || 0}
            min={0}
            max={99}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            className="bg-rose-500 text-white px-6 py-2 rounded-full hover:bg-rose-600"
          >
            Actualizar Producto
          </button>
          <a
            href="/admin/productos"
            className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full hover:bg-gray-400 text-center"
          >
            Cancelar
          </a>
        </div>
      </form>
    </div>
  )
}