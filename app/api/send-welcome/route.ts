import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(request: Request) {
  try {
    const { email, nombre } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email es requerido' }, { status: 400 })
    }

    // Configurar el transportador de correo con SMTP de Gmail
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // true para puerto 465, false para otros puertos como 587
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    // HTML del correo de bienvenida estilo premium
    const htmlContent = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); border: 1px solid #f1f5f9;">
        
        <!-- Cabecera / Banner -->
        <div style="background: linear-gradient(135deg, #f87171, #fb923c); padding: 40px 20px; text-align: center;">
          <div style="font-size: 56px; margin-bottom: 12px;">🎈🧸🎀</div>
          <h1 style="color: white; font-size: 30px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">¡Bienvenido a Juguetería Feliz!</h1>
        </div>

        <!-- Contenido Principal -->
        <div style="padding: 40px 32px; background-color: #ffffff;">
          <p style="color: #1e293b; font-size: 17px; line-height: 1.6; margin-top: 0;">
            Hola <strong style="color: #f43f5e;">${nombre || 'amigo(a)'}</strong>,
          </p>
          <p style="color: #334155; font-size: 16px; line-height: 1.6;">
            ¡Gracias por formar parte de nuestra gran familia! 🎉 Estamos súper felices de tenerte con nosotros. En Juguetería Feliz encontrarás la mayor variedad de juguetes divertidos y mágicos para niños y niñas de todas las edades.
          </p>
          <p style="color: #334155; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
            Tu cuenta ha sido creada con éxito. A partir de ahora podrás realizar compras, guardar tus productos favoritos y descargar tus facturas directamente desde tu perfil.
          </p>

          <!-- Tarjeta de Datos de Acceso -->
          <div style="background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; padding: 24px; margin-bottom: 35px;">
            <h3 style="color: #0f172a; margin-top: 0; margin-bottom: 16px; font-size: 16px; font-weight: 700; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">
              🔑 Tus datos de acceso son:
            </h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 600; width: 110px;">📧 Email:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: 700; word-break: break-all;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b; font-weight: 600;">🔒 Contraseña:</td>
                <td style="padding: 8px 0; color: #64748b; font-style: italic;">La que elegiste al registrarte</td>
              </tr>
            </table>
          </div>

          <!-- Botón de Acción -->
          <div style="text-align: center; margin: 35px 0;">
            <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}" style="background: linear-gradient(135deg, #f87171, #fb923c); color: white; padding: 16px 40px; border-radius: 50px; text-decoration: none; font-weight: 800; font-size: 16px; display: inline-block; box-shadow: 0 10px 20px rgba(248,113,113,0.3); transition: all 0.2s ease;">
              ✨ Comenzar a comprar ✨
            </a>
          </div>
        </div>

        <!-- Pie de página del correo -->
        <div style="background-color: #f8fafc; padding: 24px 32px; text-align: center; border-top: 1px solid #f1f5f9;">
          <p style="color: #64748b; font-size: 13px; margin: 0; line-height: 1.5;">
            Si tienes dudas o necesitas asistencia, respóndenos directamente a este correo.
          </p>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 12px; margin-bottom: 0;">
            © ${new Date().getFullYear()} Juguetería Feliz. Todos los derechos reservados.
          </p>
        </div>
      </div>
    `

    // Enviar el correo electrónico
    await transporter.sendMail({
      from: `"Juguetería Feliz 🎈" <${process.env.SMTP_USER}>`,
      to: email,
      subject: '🎉 ¡Bienvenido a Juguetería Feliz! Tu cuenta está lista',
      html: htmlContent,
    })

    return NextResponse.json({ success: true, message: 'Correo de bienvenida enviado' })
  } catch (error: any) {
    console.error('Error enviando correo de bienvenida:', error)
    return NextResponse.json({ error: error.message || 'Error desconocido' }, { status: 500 })
  }
}
