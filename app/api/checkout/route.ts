// 📁 app/api/checkout/route.ts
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
    const authHeader = request.headers.get('Authorization')
    const token = authHeader?.replace('Bearer ', '')
    
    if (!token) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })
    
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    
    if (userError || !user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }
    
    const { datosCliente, items, total, metodoPago, detallesPago } = await request.json()
    
    console.log('📝 Datos cliente:', datosCliente)
    console.log('📦 Items comprados:', items)
    
    // 1. Obtener o actualizar cliente
    let { data: clienteExistente } = await supabase
      .from('clientes')
      .select('id')
      .eq('email', user.email)
      .single()
    
    let clienteId = clienteExistente?.id
    
    if (clienteId) {
      const { error: updateError } = await supabase
        .from('clientes')
        .update({
          nombre: datosCliente.nombre,
          rfc: datosCliente.rfc,
          direccion: datosCliente.direccion,
          telefono: datosCliente.telefono,
          updated_at: new Date().toISOString()
        })
        .eq('id', clienteId)
      
      if (updateError) {
        console.error('Error al actualizar cliente:', updateError)
      } else {
        console.log('✅ Cliente actualizado:', clienteId)
      }
    } else {
      const { data: nuevoCliente, error: insertError } = await supabase
        .from('clientes')
        .insert({
          nombre: datosCliente.nombre,
          rfc: datosCliente.rfc,
          direccion: datosCliente.direccion,
          telefono: datosCliente.telefono,
          email: user.email,
          user_id: user.id,
          idperfil: 4,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()
      
      if (insertError) {
        console.error('Error al crear cliente:', insertError)
        return NextResponse.json({ error: 'Error al crear cliente: ' + insertError.message }, { status: 500 })
      }
      
      clienteId = nuevoCliente.id
      console.log('✅ Cliente creado:', clienteId)
    }
    
    // 2. Crear pedido
    const numeroPedido = `PED-${Date.now()}`
    
    const { data: pedido, error: pedidoError } = await supabase
      .from('pedidos')
      .insert({
        numero: numeroPedido,
        cliente_id: clienteId,
        total: total,
        estado: 'Pendiente',
        created_at: new Date().toISOString()
      })
      .select()
      .single()
    
    if (pedidoError) {
      console.error('Error al crear pedido:', pedidoError)
      return NextResponse.json({ error: 'Error al crear pedido: ' + pedidoError.message }, { status: 500 })
    }
    
    console.log('✅ Pedido creado:', pedido.id)
    
    // 3. Crear factura
    const folioFactura = `FAC-${Date.now()}`
    
    const { data: factura, error: facturaError } = await supabase
      .from('facturas')
      .insert({
        folio: folioFactura,
        cliente_id: clienteId,
        pedido_id: pedido.id,
        total: total,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()
    
    if (facturaError) {
      console.error('Error al crear factura:', facturaError)
      return NextResponse.json({ error: 'Error al crear factura: ' + facturaError.message }, { status: 500 })
    }
    
    console.log('✅ Factura creada:', factura.id)
    
    // 🔥 4. ACTUALIZAR STOCK DE PRODUCTOS
    if (items && items.length > 0) {
      for (const item of items) {
        // Obtener stock actual
        const { data: producto, error: productError } = await supabase
          .from('productos')
          .select('stock')
          .eq('id', item.id)
          .single()
        
        if (productError) {
          console.error(`Error al obtener stock del producto ${item.id}:`, productError)
          continue
        }
        
        const nuevoStock = producto.stock - item.cantidad
        
        if (nuevoStock < 0) {
          console.error(`⚠️ Stock insuficiente para producto ${item.id}. Stock actual: ${producto.stock}, solicitado: ${item.cantidad}`)
          // Opcional: cancelar la compra si no hay stock
        }
        
        // Actualizar stock
        const { error: stockError } = await supabase
          .from('productos')
          .update({ 
            stock: nuevoStock,
            updated_at: new Date().toISOString()
          })
          .eq('id', item.id)
        
        if (stockError) {
          console.error(`Error al actualizar stock del producto ${item.id}:`, stockError)
        } else {
          console.log(`✅ Stock actualizado: Producto ${item.id} - Nuevo stock: ${nuevoStock}`)
        }
      }
    }
    
    // 5. Crear detalles de factura
    if (items && items.length > 0) {
      const detalles = items.map((item: any) => ({
        factura_id: factura.id,
        producto_id: item.id,
        cantidad: item.cantidad,
        precio: item.precio
      }))
      
      const { error: detallesError } = await supabase
        .from('detalles_factura')
        .insert(detalles)
      
      if (detallesError) {
        console.error('Error al crear detalles:', detallesError)
      } else {
        console.log('✅ Detalles creados:', detalles.length)
      }
    }

    // 6. Enviar correo de factura al cliente (sin bloquear la respuesta de compra si falla el correo)
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })

      // Generar filas de la tabla de productos para el correo
      const filasProductos = items.map((item: any) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: 14px;">${item.nombre}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: 14px; text-align: center;">${item.cantidad}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: 14px; text-align: right;">$${parseFloat(item.precio).toFixed(2)}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-size: 14px; font-weight: 600; text-align: right;">$${(item.cantidad * item.precio).toFixed(2)}</td>
        </tr>
      `).join('')

      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      const invoicePdfUrl = `${siteUrl}/api/facturas/${factura.id}/pdf?metodo=${encodeURIComponent(metodoPago || 'Tarjeta de Crédito/Débito')}&detalles=${encodeURIComponent(detallesPago || 'Aprobado de forma ficticia')}`

      const emailHtml = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); border: 1px solid #f1f5f9;">
          
          <!-- Banner Superior -->
          <div style="background: linear-gradient(135deg, #f43f5e, #e11d48); padding: 35px 20px; text-align: center;">
            <div style="font-size: 50px; margin-bottom: 10px;">🛍️🎈</div>
            <h1 style="color: white; font-size: 26px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">¡Gracias por tu compra!</h1>
            <p style="color: #ffe4e6; font-size: 15px; margin: 5px 0 0 0; font-weight: 500;">Confirmación de Pedido y Factura</p>
          </div>

          <!-- Contenido Principal -->
          <div style="padding: 35px 30px;">
            <p style="color: #1e293b; font-size: 16px; line-height: 1.6; margin-top: 0;">
              Hola <strong>${datosCliente.nombre}</strong>,
            </p>
            <p style="color: #334155; font-size: 15px; line-height: 1.6;">
              Hemos recibido tu pago de forma exitosa. A continuación te presentamos el resumen de tu compra. También hemos adjuntado la factura en formato **PDF** a este correo.
            </p>

            <!-- Datos de Facturación -->
            <div style="background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; padding: 20px; margin-top: 25px; margin-bottom: 25px;">
              <h3 style="color: #0f172a; margin-top: 0; margin-bottom: 12px; font-size: 15px; font-weight: 700; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">
                🧾 Datos de Facturación:
              </h3>
              <table style="width: 100%; font-size: 14px;">
                <tr>
                  <td style="padding: 4px 0; color: #64748b; font-weight: 600; width: 100px;">Folio Factura:</td>
                  <td style="padding: 4px 0; color: #0f172a; font-weight: 700;">${factura.folio}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748b; font-weight: 600;">RFC:</td>
                  <td style="padding: 4px 0; color: #0f172a;">${datosCliente.rfc || 'No especificado'}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Dirección:</td>
                  <td style="padding: 4px 0; color: #0f172a;">${datosCliente.direccion || 'No especificada'}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Teléfono:</td>
                  <td style="padding: 4px 0; color: #0f172a;">${datosCliente.telefono || 'No especificado'}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Método Pago:</td>
                  <td style="padding: 4px 0; color: #0f172a; font-weight: 700;">${metodoPago || 'Tarjeta de Crédito/Débito'}</td>
                </tr>
                ${detallesPago ? `
                <tr>
                  <td style="padding: 4px 0; color: #64748b; font-weight: 600;">Detalles Pago:</td>
                  <td style="padding: 4px 0; color: #e11d48; font-weight: 700; font-family: monospace;">${detallesPago}</td>
                </tr>
                ` : ''}
              </table>
            </div>

            <!-- Tabla de Resumen de Productos -->
            <h3 style="color: #0f172a; margin-bottom: 12px; font-size: 15px; font-weight: 700;">
              📦 Resumen de productos:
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
                  <td style="padding: 15px 10px; text-align: right; color: #64748b; font-size: 15px; font-weight: 600; border-top: 2px solid #cbd5e1;">TOTAL:</td>
                  <td style="padding: 15px 10px; text-align: right; color: #f43f5e; font-size: 18px; font-weight: 800; border-top: 2px solid #cbd5e1;">$${parseFloat(total).toFixed(2)}</td>
                </tr>
              </tbody>
            </table>

            <!-- Botones de Acción -->
            <div style="text-align: center; margin: 35px 0 10px 0;">
              <a href="${invoicePdfUrl}" target="_blank" style="background: #0f172a; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 4px 12px rgba(15,23,42,0.15); margin-right: 10px; margin-bottom: 10px;">
                🖨️ Ver Factura en la Web
              </a>
              <a href="${siteUrl}" style="background: linear-gradient(135deg, #f43f5e, #e11d48); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 4px 12px rgba(244,63,94,0.2); margin-bottom: 10px;">
                🛍️ Seguir Comprando
              </a>
            </div>
          </div>

          <!-- Pie de Página -->
          <div style="background-color: #f8fafc; padding: 24px 30px; text-align: center; border-top: 1px solid #f1f5f9;">
            <p style="color: #64748b; font-size: 12px; margin: 0; line-height: 1.5;">
              Este es un comprobante de compra automático de Juguetería Feliz. No dudes en responder a este correo si tienes alguna pregunta.
            </p>
            <p style="color: #94a3b8; font-size: 11px; margin-top: 12px; margin-bottom: 0;">
              © ${new Date().getFullYear()} Juguetería Feliz. Todos los derechos reservados.
            </p>
          </div>
        </div>
      `

      // Generar el PDF y obtener su Buffer
      const facturaData = {
        folio: factura.folio,
        created_at: factura.created_at,
        total: total,
        metodo_pago: metodoPago || 'Tarjeta de Crédito/Débito',
        detalles_pago: detallesPago || 'Aprobado de forma ficticia',
        clientes: {
          nombre: datosCliente.nombre,
          rfc: datosCliente.rfc,
          direccion: datosCliente.direccion,
          telefono: datosCliente.telefono,
          email: datosCliente.email
        },
        detalles_factura: items.map((item: any) => ({
          productos: {
            nombre: item.nombre
          },
          cantidad: item.cantidad,
          precio: item.precio,
          subtotal: item.cantidad * item.precio
        }))
      }

      const pdfStream = await pdf(React.createElement(FacturaPDF, { factura: facturaData }) as any).toBuffer()
      const pdfBuffer = await streamToBuffer(pdfStream)

      await transporter.sendMail({
        from: `"Juguetería Feliz 🎈" <${process.env.SMTP_USER}>`,
        to: datosCliente.email,
        subject: `🎉 Comprobante de Compra #${factura.folio} - Juguetería Feliz`,
        html: emailHtml,
        attachments: [
          {
            filename: `factura_${factura.folio}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf'
          }
        ]
      })

      console.log('✅ Correo de factura enviado con archivo PDF adjunto a:', datosCliente.email)
    } catch (emailErr) {
      console.error('❌ Error al enviar correo de factura:', emailErr)
    }

    return NextResponse.json({
      success: true,
      factura_id: factura.id,
      factura_folio: factura.folio,
      pedido_id: pedido.id
    })
    
  } catch (error) {
    console.error('❌ Error en checkout:', error)
    return NextResponse.json({ error: 'Error al procesar la compra' }, { status: 500 })
  }
}