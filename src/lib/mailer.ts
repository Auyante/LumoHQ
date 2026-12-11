import nodemailer from 'nodemailer';

export interface DiagnosisMailPayload {
  ownerName: string;
  email: string;
  businessName: string;
  websiteOrProfile?: string;
  phone?: string;
  preferredChannel: string;
  needs: string;
  ip: string;
}

export interface MailResult {
  sent: boolean;
  provider: 'smtp' | 'resend' | 'none';
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends a diagnosis/contact lead notification to contact@ularion.com.
 * Reads credentials strictly from environment variables (.env).
 */
export async function sendDiagnosisEmail(payload: DiagnosisMailPayload): Promise<MailResult> {
  const to = (process.env.CONTACT_TO_EMAIL || 'contact@ularion.com').trim();
  const from = (process.env.CONTACT_FROM_EMAIL || 'Ularion <no-reply@ularion.com>').trim();

  const subject = `[Ularion] Nueva solicitud de diagnóstico: ${payload.businessName}`;
  const textBody = [
    'Nueva solicitud de diagnóstico desde ularion.com',
    '--------------------------------------------------',
    `Nombre de contacto: ${payload.ownerName}`,
    `Correo electrónico: ${payload.email}`,
    `Empresa o proyecto: ${payload.businessName}`,
    `Sitio web / Google: ${payload.websiteOrProfile || 'No proporcionado'}`,
    `Teléfono: ${payload.phone || 'No proporcionado'}`,
    `Canal preferido: ${payload.preferredChannel}`,
    `IP origen: ${payload.ip}`,
    '',
    'Necesidad / Descripción:',
    payload.needs,
  ].join('\n');

  const htmlBody = `
    <div style="font-family:system-ui,-apple-system,sans-serif;background:#EEEAE2;color:#121314;padding:24px;">
      <div style="max-width:600px;margin:0 auto;background:#F7F5F0;border:1px solid #121314;padding:24px;">
        <p style="font-family:monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#B8300B;margin:0 0 8px;">
          ULARION · FORMULARIO D-01
        </p>
        <h2 style="margin:0 0 16px;font-size:22px;">Nueva solicitud de diagnóstico</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 0;border-top:1px solid #D3CEC4;color:#5C5E5D;width:170px;">Contacto</td><td style="padding:8px 0;border-top:1px solid #D3CEC4;font-weight:600;">${escapeHtml(payload.ownerName)}</td></tr>
          <tr><td style="padding:8px 0;border-top:1px solid #D3CEC4;color:#5C5E5D;">Correo</td><td style="padding:8px 0;border-top:1px solid #D3CEC4;"><a href="mailto:${escapeHtml(payload.email)}">${escapeHtml(payload.email)}</a></td></tr>
          <tr><td style="padding:8px 0;border-top:1px solid #D3CEC4;color:#5C5E5D;">Empresa / Proyecto</td><td style="padding:8px 0;border-top:1px solid #D3CEC4;font-weight:600;">${escapeHtml(payload.businessName)}</td></tr>
          <tr><td style="padding:8px 0;border-top:1px solid #D3CEC4;color:#5C5E5D;">Sitio web / Google</td><td style="padding:8px 0;border-top:1px solid #D3CEC4;">${escapeHtml(payload.websiteOrProfile || 'No proporcionado')}</td></tr>
          <tr><td style="padding:8px 0;border-top:1px solid #D3CEC4;color:#5C5E5D;">Teléfono</td><td style="padding:8px 0;border-top:1px solid #D3CEC4;">${escapeHtml(payload.phone || 'No proporcionado')}</td></tr>
          <tr><td style="padding:8px 0;border-top:1px solid #D3CEC4;color:#5C5E5D;">Canal preferido</td><td style="padding:8px 0;border-top:1px solid #D3CEC4;">${escapeHtml(payload.preferredChannel)}</td></tr>
        </table>
        <div style="margin-top:16px;padding-top:14px;border-top:1px solid #121314;">
          <p style="font-family:monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#5C5E5D;margin:0 0 6px;">Necesidad</p>
          <p style="margin:0;line-height:1.5;white-space:pre-line;">${escapeHtml(payload.needs)}</p>
        </div>
      </div>
    </div>
  `;

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || '587');
  const smtpSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;

  if (smtpHost) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined,
      });

      await transporter.sendMail({
        from,
        to,
        replyTo: payload.email,
        subject,
        text: textBody,
        html: htmlBody,
      });

      return { sent: true, provider: 'smtp' };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'SMTP error';
      console.error('[ULARION MAIL SMTP ERROR]', message);
      return { sent: false, provider: 'smtp', error: message };
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: payload.email,
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        console.error('[ULARION MAIL RESEND ERROR]', res.status, body);
        return { sent: false, provider: 'resend', error: `Resend HTTP ${res.status}` };
      }
      return { sent: true, provider: 'resend' };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Resend error';
      console.error('[ULARION MAIL RESEND ERROR]', message);
      return { sent: false, provider: 'resend', error: message };
    }
  }

  console.warn('[ULARION MAIL] SMTP_HOST / RESEND_API_KEY not configured; email queued only in CRM log.');
  return { sent: false, provider: 'none' };
}
