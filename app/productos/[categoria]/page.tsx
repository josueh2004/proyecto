import { supabase } from '@/lib/supabaseClient'
import ProductosClient from './ProductosClient'

async function getProductosPorCategoria(categoria: string) {
  const categoriaReal = categoria === 'ninos' ? 'niño' : 'niña'
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .eq('categoria', categoriaReal)
  if (error) return []
  return data || []
}

export default async function ProductosPage({ params }: { params: Promise<{ categoria: string }> }) {
  const { categoria } = await params
  const productos = await getProductosPorCategoria(categoria)
  const titulo = categoria === 'ninos' ? '🧸 Juguetes para Niños' : '🎀 Juguetes para Niñas'
  const esNinos = categoria === 'ninos'

  return (
    <ProductosClient 
      productos={productos} 
      titulo={titulo} 
      esNinos={esNinos} 
    />
  )
}