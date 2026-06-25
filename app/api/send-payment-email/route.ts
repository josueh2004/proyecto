// 📁 app/api/send-payment-email/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import nodemailer from 'nodemailer'
import React from 'react'
import { pdf } from '@react-pdf/renderer'
import FacturaPDF from '@/components/FacturaPDF'

async function streamToBuffer(stream: any): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: any[] = []
    stream.on('data', (chunk: any) => chunks.push(chunk))
    stream.on('end', () => resolve(Buffer.concat(chunks)))
    stream.on('error', (err: any) => reject(err))
  })
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function POST(request: Request) {
  try {
    const { pedidoId } = await request.json()
    
    if (!pedidoId) {
      return NextResponse.json({ error: 'Pedido ID es requerido' }, { status: 400 })
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // 1. Obtener los detalles del pedido y cliente
    const { data: pedido, error: pedidoError } = await supabase
      .from('pedidos')
      .select('*, clientes(*)')
      .eq('id', pedidoId)
      .single()

    if (pedidoError || !pedido) {
      console.error('❌ Error al obtener pedido:', pedidoError)
      return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 })
    }

    const cliente = pedido.clientes
    if (!cliente || !cliente.email) {
      return NextResponse.json({ error: 'El cliente no tiene un correo electrónico registrado' }, { status: 400 })
    }

    // 2. Obtener la factura relacionada y sus detalles de productos
    const { data: factura, error: facturaError } = await supabase
      .from('facturas')
      .select(`
        id,
        folio,
        total,
        created_at,
        detalles_factura (
          id,
          cantidad,
          precio,
          subtotal,
          productos (
            nombre
          )
        )
      `)
      .eq('pedido_id', pedidoId)
      .single()

    if (facturaError || !factura) {
      console.error('❌ Error al obtener factura para el pedido:', facturaError)
      // Si no hay factura, no podemos enviar el comprobante completo
      return NextResponse.json({ error: 'Factura no encontrada para este pedido' }, { status: 404 })
    }

    console.log(`✉️ Enviando correo de confirmación de pago para Pedido ${pedido.numero} / Factura ${factura.folio}`)

    // 3. Configurar transporte SMTP
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    // Construir la tabla de productos para el correo
    const detalles = (factura as any).detalles_factura || []
    const filasProductos = detalles.map((d: any) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: 14px;">${d.productos?.nombre || 'Juguete'}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: 14px; text-align: center;">${d.cantidad}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: 14px; text-align: right;">$${parseFloat(d.precio).toFixed(2)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-size: 14px; font-weight: 600; text-align: right;">$${parseFloat(d.subtotal).toFixed(2)}</td>
      </tr>
    `).join('')

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    // Pasamos el método de pago por defecto o el que podamos inferir (los detalles se marcarán como pagados)
    const invoicePdfUrl = `${siteUrl}/api/facturas/${factura.id}/pdf?metodo=${encodeURIComponent('Pago Confirmado')}&detalles=${encodeURIComponent('Verificado por Administrador')}`

    const emailHtml = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); border: 1px solid #f1f5f9;">
        
        <!-- Banner Superior -->
        <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 35px 20px; text-align: center;">
          <div style="font-size: 50px; margin-bottom: 10px;">🟢🧸🎈</div>
          <h1 style="color: white; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">¡Pago Recibido y Confirmado!</h1>
          <p style="color: #d1fae5; font-size: 15px; margin: 5px 0 0 0; font-weight: 500;">Tu pedido está listo para ser preparado</p>
        </div>

        <!-- Contenido Principal -->
        <div style="padding: 35px 30px;">
          <p style="color: #1e293b; font-size: 16px; line-height: 1.6; margin-top: 0;">
            Hola <strong>${cliente.nombre}</strong>,
          </p>
          <p style="color: #334155; font-size: 15px; line-height: 1.6;">
            Te informamos que hemos recibido y validado correctamente tu pago para el pedido <strong>${pedido.numero}</strong>. Tu factura con folio <strong>${factura.folio}</strong> ha sido actualizada al estado <strong>PAGADA</strong>.
          </p>
          <p style="color: #334155; font-size: 15px; line-height: 1.6;">
            Hemos adjuntado el archivo **PDF** actualizado de tu factura a este correo electrónico. Nuestro equipo ya se encuentra preparando tus juguetes para enviarlos lo antes posible.
          </p>

          <!-- Datos de Facturación -->
          <div style="background-color: #f0fdf4; border-radius: 12px; border: 1px solid #bbf7d0; padding: 20px; margin-top: 25px; margin-bottom: 25px;">
            <h3 style="color: #065f46; margin-top: 0; margin-bottom: 12px; font-size: 15px; font-weight: 700; border-bottom: 2px solid #bbf7d0; padding-bottom: 6px;">
              🧾 Comprobante de Pago Confirmado:
            </h3>
            <table style="width: 100%; font-size: 14px;">
              <tr>
                <td style="padding: 4px 0; color: #047857; font-weight: 600; width: 120px;">Folio Factura:</td>
                <td style="padding: 4px 0; color: #065f46; font-weight: 700;">${factura.folio}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #047857; font-weight: 600;">Estado de Factura:</td>
                <td style="padding: 4px 0; color: #10b981; font-weight: 800; text-transform: uppercase;">🟢 PAGADA</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #047857; font-weight: 600;">Monto Liquidado:</td>
                <td style="padding: 4px 0; color: #065f46; font-weight: 700;">$${parseFloat(factura.total).toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #047857; font-weight: 600;">RFC Receptor:</td>
                <td style="padding: 4px 0; color: #334155;">${(cliente.rfc || 'XAXX010101000').toUpperCase()}</td>
              </tr>
            </table>
          </div>

          <!-- Tabla de Resumen de Productos -->
          <h3 style="color: #0f172a; margin-bottom: 12px; font-size: 15px; font-weight: 700;">
            📦 Detalles de tu compra:
          </h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
            <thead>
              <tr style="background-color: #f1f5f9;">
                <th style="padding: 10px; border-bottom: 2px solid #cbd5e1; text-align: left; color: #475569; font-size: 13px; font-weight: 700;">Producto</th>
                <th style="padding: 10px; border-bottom: 2px solid #cbd5e1; text-align: center; color: #475569; font-size: 13px; font-weight: 700; width: 60px;">Cant.</th>
                <th style="padding: 10px; border-bottom: 2px solid #cbd5e1; text-align: right; color: #475569; font-size: 13px; font-weight: 700; width: 80px;">Precio</th>
                <th style="padding: 10px; border-bottom: 2px solid #cbd5e1; text-align: right; color: #475569; font-size: 13px; font-weight: 700; width: 90px;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${filasProductos}
              <tr>
                <td colspan="2" style="padding: 15px 10px; text-align: left;"></td>
                <td style="padding: 15px 10px; text-align: right; color: #64748b; font-size: 15px; font-weight: 600; border-top: 2px solid #cbd5e1;">TOTAL PAGADO:</td>
                <td style="padding: 15px 10px; text-align: right; color: #10b981; font-size: 18px; font-weight: 800; border-top: 2px solid #cbd5e1;">$${parseFloat(factura.total).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <!-- Botones de Acción -->
          <div style="text-align: center; margin: 35px 0 10px 0;">
            <a href="${invoicePdfUrl}" target="_blank" style="background: #0f172a; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 4px 12px rgba(15,23,42,0.15); margin-right: 10px; margin-bottom: 10px;">
              🖨️ Ver Factura Digital (Web)
            </a>
            <a href="${siteUrl}" style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 4px 12px rgba(16,185,129,0.2); margin-bottom: 10px;">
              🛍️ Volver a la Tienda
            </a>
          </div>
        </div>

        <!-- Pie de Página -->
        <div style="background-color: #f8fafc; padding: 24px 30px; text-align: center; border-top: 1px solid #f1f5f9;">
          <p style="color: #64748b; font-size: 12px; margin: 0; line-height: 1.5;">
            Este es un correo automático de Juguetería Feliz para confirmar tu pago. Por favor, no respondas directamente a este mensaje.
          </p>
          <p style="color: #94a3b8; font-size: 11px; margin-top: 12px; margin-bottom: 0;">
            © ${new Date().getFullYear()} Juguetería Feliz. Todos los derechos reservados.
          </p>
        </div>
      </div>
    `;

    // 4. Generar el PDF adjunto con el sello de "PAGADA"
    const facturaData = {
      folio: factura.folio,
      created_at: factura.created_at,
      total: factura.total,
      estado_pago: 'Pagado', // Pasamos que ya está pagada para el badge en el PDF
      metodo_pago: 'Pago Confirmado',
      detalles_pago: 'Verificado por Administrador',
      clientes: {
        nombre: cliente.nombre,
        rfc: cliente.rfc,
        direccion: cliente.direccion,
        telefono: cliente.telefono,
        email: cliente.email
      },
      detalles_factura: detalles.map((d: any) => ({
        productos: {
          nombre: d.productos?.nombre || 'Juguete'
        },
        cantidad: d.cantidad,
        precio: d.precio,
        subtotal: d.subtotal
      }))
    }

    const pdfStream = await pdf(React.createElement(FacturaPDF, { factura: facturaData }) as any).toBuffer()
    const pdfBuffer = await streamToBuffer(pdfStream)

    // 5. Enviar correo electrónico
    await transporter.sendMail({
      from: `"Juguetería Feliz 🎈" <${process.env.SMTP_USER}>`,
      to: cliente.email,
      subject: `🟢 ¡Pago Confirmado! Factura #${factura.folio} - Juguetería Feliz`,
      html: emailHtml,
      attachments: [
        {
          filename: `factura_PAGADA_${factura.folio}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ]
    })

    console.log('✅ Correo de pago confirmado enviado con éxito a:', cliente.email)

    return NextResponse.json({ success: true, message: 'Correo de pago confirmado enviado' })
  } catch (error: any) {
    console.error('❌ Error en send-payment-email:', error)
    return NextResponse.json({ error: 'Error al enviar el correo de confirmación de pago: ' + error.message }, { status: 500 })
  }
}
