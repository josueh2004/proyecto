'use client'

import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext<any>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState(null)
  const [cliente, setCliente] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchUserAndCliente = async () => {
      setLoading(true)
      
      // Obtener usuario actual
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      setUser(currentUser as any)

      if (currentUser?.email) {
        // Obtener cliente por email
        const { data: clienteData } = await supabase
          .from('clientes')
          .select('*')
          .eq('email', currentUser.email)
          .maybeSingle()
        
        console.log('Cliente encontrado:', clienteData)
        setCliente(clienteData)
      }
      
      setLoading(false)
    }

    fetchUserAndCliente()

    // Escuchar cambios en autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user as any || null)
      
      if (session?.user?.email) {
        const { data: clienteData } = await supabase
          .from('clientes')
          .select('*')
          .eq('email', session.user.email)
          .maybeSingle()
        setCliente(clienteData)
      } else {
        setCliente(null)
      }
      
      router.refresh()
    })

    return () => subscription.unsubscribe()
  }, [router])

  return (
    <AuthContext.Provider value={{ user, cliente, loading, supabase }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)