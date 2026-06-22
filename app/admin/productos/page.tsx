'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Image from 'next/image'

export default function AdminProductosPage() {
  const router = useRouter()
  const [productos, setProductos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const cargarProductos = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('productos')
      .select('*')
      .order('id', { ascending: false })

    if (!error) {
      setProductos(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    cargarProductos()
  }, [])

  const eliminarProducto = async (id: number) => {
    if (!confirm('¿Eliminar este producto?')) return

    const { error } = await supabase
      .from('productos')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error al eliminar: ' + error.message)
    } else {
      alert('✅ Producto eliminado')
      cargarProductos()
    }
  }

  if (loading) {
    return <div className="p-4">Cargando...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">🧸 Productos</h1>
        <a
          href="/admin/productos/crear"
          className="bg-rose-500 text-white px-4 py-2 rounded-full hover:bg-rose-600"
        >
          + Nuevo Producto
        </a>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Imagen</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Nombre</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Categoría</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Precio</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Stock</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {productos.map((producto) => (
              <tr key={producto.id}>
                <td className="px-4 py-3 text-sm">{producto.id}</td>
                <td className="px-4 py-3">
                  {producto.imagen ? (
                    <div className="relative w-10 h-10">
                      <img src={producto.imagen} alt={producto.nombre} className="w-10 h-10 object-cover rounded" />
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">Sin imagen</span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm font-medium">{producto.nombre}</td>
                <td className="px-4 py-3 text-sm">{producto.categoria === 'niño' ? '🧸 Niño' : '🎀 Niña'}</td>
                <td className="px-4 py-3 text-sm">${producto.precio}</td>
                <td className="px-4 py-3 text-sm">{producto.stock}</td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex gap-2">
                    <a
                      href={`/admin/productos/editar/${producto.id}`}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      Editar
                    </a>
                    <button
                      onClick={() => eliminarProducto(producto.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}