// 📁 app/vendedor/pedidos/editar/[id]/page.tsx
import { supabase } from '@/lib/supabaseClient'
import { notFound, redirect } from 'next/navigation'

async function getClientes() {
  const { data } = await supabase
    .from('clientes')
    .select('*')
    .order('nombre')
  return data || []
}

export default async function VendedorEditarPedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  // Cargar pedido con cliente
  const { data: pedido, error } = await supabase
    .from('pedidos')
    .select('*, clientes(*)')
    .eq('id', id)
    .single()

  if (error || !pedido) {
    notFound()
  }

  const clientes = await getClientes()

  async function actualizarPedido(formData: FormData) {
    'use server'
    
    const updates = {
      numero: formData.get('numero') as string,
      cliente_id: parseInt(formData.get('cliente_id') as string),
      estado: formData.get('estado') as string,
      total: parseFloat(formData.get('total') as string)
    }

    const { error } = await supabase
      .from('pedidos')
      .update(updates)
      .eq('id', id)

    if (error) {
      console.error('Error updating order:', error)
    } else if (updates.estado === 'Pagado') {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      try {
        await fetch(`${siteUrl}/api/send-payment-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pedidoId: parseInt(id) })
        })
      } catch (err) {
        console.error('Error sending payment notification:', err)
      }
    }

    redirect('/vendedor/pedidos')
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800">✏️ Editar Pedido</h1>
          <p className="text-slate-500 text-sm mt-0.5">Modifica los detalles del pedido seleccionado.</p>
        </div>

        <form action={actualizarPedido} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Número de Pedido *</label>
            <input 
              type="text" 
              name="numero" 
              defaultValue={pedido.numero} 
              required 
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500" 
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Cliente Asociado *</label>
            <select 
              name="cliente_id" 
              defaultValue={pedido.cliente_id} 
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              {clientes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({c.email})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Estado de Pago *</label>
              <select 
                name="estado" 
                defaultValue={pedido.estado || 'Pendiente'} 
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="Pendiente">🟡 Pendiente</option>
                <option value="Pagado">🟢 Pagado</option>
                <option value="Cancelado">🔴 Cancelado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Monto Total ($) *</label>
              <input 
                type="number" 
                step="0.01" 
                name="total" 
                defaultValue={pedido.total} 
                required 
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-500" 
              />
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-100">
            <button 
              type="submit" 
              className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-6 py-3 rounded-xl shadow-md shadow-rose-100 hover:shadow-lg transition-all duration-150 cursor-pointer"
            >
              Actualizar Pedido
            </button>
            <a 
              href="/vendedor/pedidos" 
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
