'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function CrearPedidoPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [clientes, setClientes] = useState<any[]>([])
  const [productos, setProductos] = useState<any[]>([])
  const [items, setItems] = useState<any[]>([])
  const [selectedProducto, setSelectedProducto] = useState('')
  const [cantidad, setCantidad] = useState(1)

  useEffect(() => {
    const cargarDatos = async () => {
      const { data: clientesData } = await supabase.from('clientes').select('*').order('nombre')
      const { data: productosData } = await supabase.from('productos').select('*').order('nombre')
      setClientes(clientesData || [])
      setProductos(productosData || [])
    }
    cargarDatos()
  }, [])

  const agregarItem = () => {
    if (!selectedProducto) return
    const producto = productos.find(p => p.id.toString() === selectedProducto)
    if (!producto) return

    setItems([...items, {
      producto_id: producto.id,
      nombre: producto.nombre,
      cantidad: cantidad,
      precio_unitario: producto.precio,
      subtotal: producto.precio * cantidad
    }])
    setSelectedProducto('')
    setCantidad(1)
  }

  const eliminarItem = (index: number) => {
    const nuevosItems = [...items]
    nuevosItems.splice(index, 1)
    setItems(nuevosItems)
  }

  const calcularTotal = () => {
    return items.reduce((sum, item) => sum + item.subtotal, 0)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const clienteId = parseInt(form.get('cliente_id') as string)
    const numero = form.get('numero') as string
    const total = calcularTotal()

    // Crear pedido
    const { data: pedido, error: pedidoError } = await supabase
      .from('pedidos')
      .insert([{
        numero,
        cliente_id: clienteId,
        total,
        estado: 'Pendiente'
      }])
      .select()
      .single()

    if (pedidoError) {
      alert('Error: ' + pedidoError.message)
      setLoading(false)
      return
    }

    // Crear detalles del pedido
    const detalles = items.map(item => ({
      pedido_id: pedido.id,
      producto_id: item.producto_id,
      cantidad: item.cantidad,
      precio_unitario: item.precio_unitario
    }))

    const { error: detalleError } = await supabase
      .from('detalle_pedidos')
      .insert(detalles)

    if (detalleError) {
      alert('Error al guardar detalles: ' + detalleError.message)
    } else {
      alert('✅ Pedido creado')
      router.push('/admin/pedidos')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">📦 Crear Pedido</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Número de Pedido</label>
            <input type="text" name="numero" required className="w-full border rounded-lg p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Cliente</label>
            <select name="cliente_id" required className="w-full border rounded-lg p-2">
              <option value="">Seleccione...</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre} - {c.email}</option>)}
            </select>
          </div>
        </div>

        <div className="border-t pt-4">
          <h2 className="text-lg font-bold mb-3">Productos</h2>
          <div className="flex gap-2 mb-4">
            <select
              value={selectedProducto}
              onChange={(e) => setSelectedProducto(e.target.value)}
              className="flex-1 border rounded-lg p-2"
            >
              <option value="">Seleccione producto...</option>
              {productos.map(p => <option key={p.id} value={p.id}>{p.nombre} - ${p.precio}</option>)}
            </select>
            <input
              type="number"
              value={cantidad}
              onChange={(e) => setCantidad(parseInt(e.target.value))}
              min="1"
              className="w-24 border rounded-lg p-2 text-center"
            />
            <button type="button" onClick={agregarItem} className="bg-rose-500 text-white px-4 rounded-lg">Agregar</button>
          </div>

          {items.length > 0 && (
            <table className="w-full border">
              <thead className="bg-gray-50">
                <tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-2">{item.nombre}</td>
                    <td className="p-2 text-center">{item.cantidad}</td>
                    <td className="p-2">${item.precio_unitario}</td>
                    <td className="p-2 font-bold">${item.subtotal}</td>
                    <td className="p-2"><button type="button" onClick={() => eliminarItem(idx)} className="text-red-500">X</button></td>
                  </tr>
                ))}
                <tr className="bg-gray-50">
                  <td colSpan={3} className="p-2 text-right font-bold">Total:</td>
                  <td className="p-2 font-bold text-rose-500">${calcularTotal()}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          )}
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" disabled={loading || items.length === 0} className="bg-rose-500 text-white px-6 py-2 rounded-full">
            {loading ? 'Guardando...' : 'Guardar Pedido'}
          </button>
          <a href="/admin/pedidos" className="bg-gray-300 px-6 py-2 rounded-full">Cancelar</a>
        </div>
      </form>
    </div>
  )
}