import { NextResponse, type NextRequest } from 'next/server';
import { getClientIp } from '@/lib/security/client-ip';
import { honeypotTripped } from '@/lib/security/guard';
import { z } from 'zod';
import { crmStore } from '@/lib/crm-store';
import { SIGNAL_KEYS } from '@/lib/crm-engine';
import { sendDiagnosisEmail } from '@/lib/mailer';
import type { ProspectItem } from '@/lib/crm';

const sanitize = (str: string) => str.replace(/[<>]/g, '').trim();

const MIN_FILL_MS = 2500;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;

// Zod Schema with strict input validation and anti-XSS sanitization
const diagnosisSchema = z.object({
  ownerName: z
    .string()
    .min(2, 'El nombre de contacto debe tener al menos 2 caracteres')
    .max(80, 'Nombre demasiado largo')
    .transform(sanitize),
  email: z
    .string()
    .trim()
    .email('Correo electrónico no válido')
    .max(120, 'Correo demasiado largo')
    .transform(sanitize),
  businessName: z
    .string()
    .min(2, 'El nombre de la empresa o proyecto es obligatorio')
    .max(100, 'Nombre demasiado largo')
    .transform(sanitize),
  websiteOrProfile: z
    .string()
    .max(200, 'Enlace demasiado largo')
    .optional()
    .default('')
    .transform(sanitize),
  phone: z
    .string()
    .max(20, 'Teléfono inválido')
    .optional()
    .default('')
    .transform(sanitize)
    .refine((v) => v === '' || (v.replace(/\D/g, '').length >= 10 && /^[+0-9\s().-]+$/.test(v)), {
      message: 'Formato de teléfono no válido',
    }),
  preferredChannel: z.enum(['email', 'whatsapp', 'sms', 'call']).default('email'),
  needs: z
    .string()
    .min(10, 'Cuéntanos brevemente qué necesitas (mínimo 10 caracteres)')
    .max(1000, 'Descripción demasiado larga')
    .transform(sanitize),
  formStartedAt: z.number().finite().optional(),
  tcpaConsent: z.literal(true, {
    errorMap: () => ({ message: 'Debes aceptar el consentimiento de contacto' }),
  }),
});

// In-memory rate limiter per IP (max 5 requests per 15 minutes per IP)
const rateLimitMap = new Map<string, { count: number; expiresAt: number }>();

function pruneRateLimitMap(now: number) {
  if (rateLimitMap.size < 500) return;
  for (const [k, v] of rateLimitMap.entries()) {
    if (now >= v.expiresAt) rateLimitMap.delete(k);
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. IP extraction & Rate Limiting (max 5 requests per 15 minutes per IP)
    const ip = getClientIp(request.headers);
    const now = Date.now();
    pruneRateLimitMap(now);

    const clientRate = rateLimitMap.get(ip);
    if (clientRate) {
      if (now < clientRate.expiresAt) {
        if (clientRate.count >= RATE_MAX_REQUESTS) {
          const retryAfter = Math.max(1, Math.ceil((clientRate.expiresAt - now) / 1000));
          return NextResponse.json(
            {
              error:
                'Demasiadas solicitudes desde esta dirección IP. Por favor espera unos minutos antes de intentar de nuevo.',
            },
            {
              status: 429,
              headers: { 'Retry-After': String(retryAfter) },
            }
          );
        }
        clientRate.count++;
      } else {
        rateLimitMap.set(ip, { count: 1, expiresAt: now + RATE_WINDOW_MS });
      }
    } else {
      rateLimitMap.set(ip, { count: 1, expiresAt: now + RATE_WINDOW_MS });
    }

    // 2. Parse & check antispam traps
    const json = await request.json();

    // Honeypot: the hidden "website" field is invisible to people. If filled, block IP and fake success.
    const trap = honeypotTripped(request, json, 'diagnosis');
    if (trap) return trap;

    // Minimum fill-time check to block instant automated bot submissions
    if (typeof json?.formStartedAt === 'number') {
      const elapsed = now - json.formStartedAt;
      if (elapsed < MIN_FILL_MS || elapsed < 0 || json.formStartedAt > now + 60_000) {
        return NextResponse.json(
          { error: 'Por favor tómate un momento para revisar tus datos antes de enviar.' },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Solicitud incompleta. Recarga la página e inténtalo de nuevo.' },
        { status: 400 }
      );
    }

    // 3. Validate & sanitize payload
    const result = diagnosisSchema.safeParse(json);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos no válidos', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    // 4. Register lead in CRM
    const channelLabel: Record<typeof data.preferredChannel, string> = {
      email: 'Correo electrónico',
      whatsapp: 'WhatsApp',
      sms: 'Texto (SMS)',
      call: 'Llamada',
    };

    const note =
      `[${new Date().toLocaleDateString('es-US')}] Solicitud de diagnóstico web (${channelLabel[data.preferredChannel]}). ` +
      `Correo: ${data.email}. Sitio/Google: ${data.websiteOrProfile || 'No proporcionado'}. ` +
      `Necesidad: ${data.needs}. Consentimiento marcado: ${new Date().toISOString()}.`;

    const existing = data.phone ? crmStore.findByPhone(data.phone) : undefined;
    if (existing) {
      crmStore.addNote(
        existing.id,
        existing.optedOut ? `${note} OJO: este negocio había pedido no ser contactado.` : note
      );
    } else {
      crmStore.create({
        businessName: data.businessName,
        ownerName: data.ownerName,
        email: data.email,
        phone: data.phone || 'Pendiente',
        city: 'Texas',
        websiteOrProfile: data.websiteOrProfile || undefined,
        googleMapsUrl: data.websiteOrProfile?.startsWith('http') ? data.websiteOrProfile : undefined,
        needs: data.needs,
        category: 'Servicios Locales',
        source: 'WEB',
        batchNumber: 1,
        stage: 'LISTED',
        signals: Object.fromEntries(SIGNAL_KEYS.map((k) => [k, false])) as ProspectItem['signals'],
        followUpCount: 0,
        contactNotes: [note],
        preferredChannel:
          data.preferredChannel === 'whatsapp'
            ? 'WhatsApp'
            : data.preferredChannel === 'call'
              ? 'Llamada'
              : 'Email',
        questionSource: data.websiteOrProfile || 'Web directa',
      });
    }

    // 5. Deliver notification email to contact@ularion.com
    const mailResult = await sendDiagnosisEmail({
      ownerName: data.ownerName,
      email: data.email,
      businessName: data.businessName,
      websiteOrProfile: data.websiteOrProfile,
      phone: data.phone,
      preferredChannel: channelLabel[data.preferredChannel],
      needs: data.needs,
      ip,
    });

    console.log(
      '[ULARION] Diagnóstico web registrado:',
      data.businessName,
      '| mail:',
      mailResult.provider,
      mailResult.sent ? 'sent' : 'logged'
    );

    return NextResponse.json({
      success: true,
      message: 'Solicitud recibida con éxito. Te responderemos en menos de 24 horas hábiles.',
      lead: {
        businessName: data.businessName,
        email: data.email,
      },
    });
  } catch (error) {
    console.error('[API Diagnosis Error]', error);
    return NextResponse.json(
      { error: 'Error interno del servidor al procesar la solicitud' },
      { status: 500 }
    );
  }
}
