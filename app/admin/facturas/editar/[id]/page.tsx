import { supabase } from '@/lib/supabaseClient'
import { notFound, redirect } from 'next/navigation'

async function getClientes() {
  const { data } = await supabase.from('clientes').select('*').order('nombre')
  return data || []
}

async function getPedidos() {
  const { data } = await supabase.from('pedidos').select('*, clientes(nombre)').order('id', { ascending: false })
  return data || []
}

export default async function EditarFacturaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const { data: factura, error } = await supabase
    .from('facturas')
    .select('*, clientes(*)')
    .eq('id', id)
    .single()

  if (error || !factura) notFound()

  const clientes = await getClientes()
  const pedidos = await getPedidos()

  async function actualizarFactura(formData: FormData) {
    'use server'
    await supabase.from('facturas').update({
      folio: formData.get('folio'),
      cliente_id: parseInt(formData.get('cliente_id') as string),
      pedido_id: parseInt(formData.get('pedido_id') as string),
      total: parseFloat(formData.get('total') as string)
    }).eq('id', id)
    redirect('/admin/facturas')
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">✏️ Editar Factura</h1>
      <form action={actualizarFactura} className="bg-white rounded-xl p-6 shadow space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Folio</label>
          <input type="text" name="folio" defaultValue={factura.folio} required className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Cliente</label>
          <select name="cliente_id" defaultValue={factura.cliente_id} className="w-full border rounded-lg p-2">
            {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Pedido</label>
          <select name="pedido_id" defaultValue={factura.pedido_id} className="w-full border rounded-lg p-2">
            {pedidos.map(p => <option key={p.id} value={p.id}>Pedido #{p.numero} - ${p.total}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Total</label>
          <input type="number" step="0.01" name="total" defaultValue={factura.total} required className="w-full border rounded-lg p-2" />
        </div>
        <div className="flex gap-4 pt-4">
          <button type="submit" className="bg-rose-500 text-white px-6 py-2 rounded-full">Actualizar</button>
          <a href="/admin/facturas" className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full">Cancelar</a>
        </div>
      </form>
    </div>
  )
}