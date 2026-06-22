'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function CrearFacturaPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [clientes, setClientes] = useState<any[]>([])
  const [pedidos, setPedidos] = useState<any[]>([])
  const [formaspago, setFormaspago] = useState<any[]>([])
  const [estados, setEstados] = useState<any[]>([])
  const [archivo, setArchivo] = useState<File | null>(null)
  const [formData, setFormData] = useState({
    folio: '',
    fecha: new Date().toISOString().split('T')[0],
    idcliente: '',
    idpedido: '',
    idformapago: '',
    idestado: '',
    total: '',
    observaciones: ''
  })

  useEffect(() => {
    const cargarDatos = async () => {
      const [clientesRes, pedidosRes, formasRes, estadosRes] = await Promise.all([
        supabase.from('clientes').select('*').order('nombre'),
        supabase.from('pedidos').select('*, clientes(nombre)').order('id', { ascending: false }),
        supabase.from('formaspago').select('*').order('nombre'),
        supabase.from('estadofacturas').select('*').order('nombre')
      ])
      setClientes(clientesRes.data || [])
      setPedidos(pedidosRes.data || [])
      setFormaspago(formasRes.data || [])
      setEstados(estadosRes.data || [])
    }
    cargarDatos()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setArchivo(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    let archivoUrl = null
    if (archivo) {
      const fileExt = archivo.name.split('.').pop()
      const fileName = `${Date.now()}.${fileExt}`
      const { error: uploadError } = await supabase.storage
        .from('facturas')
        .upload(fileName, archivo)
      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage.from('facturas').getPublicUrl(fileName)
        archivoUrl = publicUrl
      }
    }

    const { error } = await supabase.from('facturas').insert([{
      folio: formData.folio,
      fecha: formData.fecha,
      cliente_id: parseInt(formData.idcliente),
      pedido_id: parseInt(formData.idpedido),
      formapago_id: parseInt(formData.idformapago),
      estado_id: parseInt(formData.idestado),
      total: parseFloat(formData.total),
      observaciones: formData.observaciones,
      archivo: archivoUrl
    }])

    if (error) {
      alert('Error: ' + error.message)
    } else {
      alert('✅ Factura creada')
      router.push('/admin/facturas')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-rose-500">🧾 Crear Nueva Factura</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Folio</label>
            <input type="text" name="folio" onChange={handleChange} required className="w-full border rounded-lg p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Fecha</label>
            <input type="date" name="fecha" value={formData.fecha} onChange={handleChange} className="w-full border rounded-lg p-2" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Cliente</label>
            <select name="idcliente" onChange={handleChange} required className="w-full border rounded-lg p-2">
              <option value="">Seleccione...</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre} - {c.email}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Pedido</label>
            <select name="idpedido" onChange={handleChange} required className="w-full border rounded-lg p-2">
              <option value="">Seleccione...</option>
              {pedidos.map(p => <option key={p.id} value={p.id}>Pedido #{p.numero} - ${p.total}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Forma de Pago</label>
            <select name="idformapago" onChange={handleChange} required className="w-full border rounded-lg p-2">
              <option value="">Seleccione...</option>
              {formaspago.map(f => <option key={f.id} value={f.id}>{f.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Estado</label>
            <select name="idestado" onChange={handleChange} required className="w-full border rounded-lg p-2">
              <option value="">Seleccione...</option>
              {estados.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Total</label>
            <input type="number" step="0.01" name="total" onChange={handleChange} required className="w-full border rounded-lg p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Archivo (PDF/Imagen)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="w-full border rounded-lg p-2" />
            <p className="text-xs text-gray-500 mt-1">Formatos: PDF, JPG, PNG. Máx 2MB</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Observaciones</label>
          <textarea
            name="observaciones"
            rows={8}
            onChange={handleChange}
            className="w-full border rounded-lg p-2 resize-y"
            placeholder="Escribe aquí las observaciones de la factura..."
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" disabled={loading} className="bg-rose-500 text-white px-6 py-2 rounded-full">
            {loading ? 'Guardando...' : 'Guardar Factura'}
          </button>
          <a href="/admin/facturas" className="bg-gray-300 text-gray-700 px-6 py-2 rounded-full">Cancelar</a>
        </div>
      </form>
    </div>
  )
}