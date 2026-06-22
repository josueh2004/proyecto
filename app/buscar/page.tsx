import { supabase } from '@/lib/supabaseClient'
import ProductosClient from '../productos/[categoria]/ProductosClient'

export default async function BuscarPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const query = q || ''

  const { data: productos, error } = await supabase
    .from('productos')
    .select('*')
    .or(`nombre.ilike.%${query}%,descripcion.ilike.%${query}%`)

  const titulo = `🔍 Resultados de búsqueda para: "${query}"`

  return (
    <ProductosClient 
      productos={productos || []} 
      titulo={titulo} 
      esNinos={true} 
    />
  )
}
