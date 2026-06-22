// 📁 app/vendedor/page.tsx
import { redirect } from 'next/navigation'

export default function VendedorRedirectPage() {
  redirect('/vendedor/pedidos')
}
