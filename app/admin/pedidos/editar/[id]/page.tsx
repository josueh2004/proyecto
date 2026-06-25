import { supabase } from '@/lib/supabaseClient'
import { notFound, redirect } from 'next/navigation'

async function getClientes() {
  const { data } = await supabase.from('clientes').select('*').order('nombre')
  return data || []
}

export default async function EditarPedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const { data: pedido, error } = await supabase
    .from('pedidos')
    .select('*, clientes(*)')
    .eq('id', id)
    .single()

  if (error || !pedido) notFound()

  const clientes = await getClientes()

  async function actualizarPedido(formData: FormData) {
    'use server'
    const estado = formData.get('estado') as string
    await supabase.from('pedidos').update({
      numero: formData.get('numero'),
      cliente_id: parseInt(formData.get('cliente_id') as string),
      estado: estado,
      total: parseFloat(formData.get('total') as string)
    }).eq('id', id)
    
    if (estado === 'Pagado') {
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
    
    redirect('/admin/pedidos')
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">✏️ Editar Pedido</h1>
      <form action={actualizarPedido} className="bg-white rounded-xl p-6 shadow space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Número</label>
          <input type="text" name="numero" defaultValue={pedido.numero} required className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Cliente</label>
          <select name="cliente_id" defaultValue={pedido.cliente_id} className="w-full border rounded-lg p-2">
            {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Estado</label>
          <select name="estado" defaultValue={pedido.estado || 'Pendiente'} className="w-full border rounded-lg p-2">
            <option value="Pendiente">Pendiente</option>
            <option value="Pagado">Pagado</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Total</label>
          <input type="number" step="0.01" name="total" defaultValue={pedido.total} required className="w-full border rounded-lg p-2" />
        </div>
        <div className="flex gap-4 pt-4">
          <button type="submit" className="bg-rose-500 text-white px-6 py-2 rounded-full">Actualizar</button>
          <a href="/admin/pedidos" className="bg-gray-300 px-6 py-2 rounded-full">Cancelar</a>
        </div>
      </form>
    </div>
  )
}