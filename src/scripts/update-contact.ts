/**
 * Actualiza en Payload teléfono, WhatsApp y horario (ES + EN).
 *
 * Uso:
 *   npx cross-env NODE_OPTIONS="--no-deprecation --require ./scripts/patch-next-env.cjs" tsx src/scripts/update-contact.ts
 */
import { config as loadEnv } from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '../..')

loadEnv({ path: path.join(root, '.env.local') })
loadEnv({ path: path.join(root, '.env.vps.local') })
loadEnv()

async function updateContact() {
  if (!process.env.DATABASE_URI) throw new Error('DATABASE_URI is required')
  if (!process.env.PAYLOAD_SECRET) throw new Error('PAYLOAD_SECRET is required')

  process.env.NEXT_PUBLIC_SERVER_URL =
    process.env.NEXT_PUBLIC_SERVER_URL || 'https://mardinilawfirm.com'

  const { getPayload } = await import('payload')
  const { default: config } = await import('../payload.config')
  const { fallbackCMS } = await import('../lib/cms/fallback')
  const { fallbackCMSEn } = await import('../lib/cms/fallback.en')

  const payload = await getPayload({ config })
  const s = fallbackCMS.siteSettings
  const en = fallbackCMSEn.siteSettings

  const current = (await payload.findGlobal({
    slug: 'site-settings',
    locale: 'es',
    depth: 0,
  })) as { socialLinks?: { id?: string; platform: string; url: string }[] }

  const socialLinks = (current.socialLinks || []).map((link) =>
    link.platform?.toLowerCase() === 'whatsapp'
      ? { ...link, url: `https://wa.me/${s.whatsappNumber}` }
      : link,
  )

  if (!socialLinks.some((l) => l.platform?.toLowerCase() === 'whatsapp')) {
    socialLinks.push({ platform: 'whatsapp', url: `https://wa.me/${s.whatsappNumber}` })
  }

  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'es',
    data: {
      phone: s.phone,
      whatsappNumber: s.whatsappNumber,
      whatsappAutoMessage: s.whatsappAutoMessage,
      workHours: s.workHours,
      socialLinks,
    },
    depth: 0,
  })
  console.log(`✓ ES: ${s.phone} | WhatsApp ${s.whatsappNumber} | Horario ${s.workHours}`)

  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'en',
    data: {
      whatsappAutoMessage: en.whatsappAutoMessage,
      workHours: en.workHours,
    },
    depth: 0,
  })
  console.log(`✓ EN: Horario ${en.workHours} + mensaje WhatsApp actualizado`)

  const verifyEs = (await payload.findGlobal({
    slug: 'site-settings',
    locale: 'es',
    depth: 0,
  })) as { phone?: string; whatsappNumber?: string; workHours?: string }

  console.log('Verificación CMS:', {
    phone: verifyEs.phone,
    whatsappNumber: verifyEs.whatsappNumber,
    workHours: verifyEs.workHours,
  })

  process.exit(0)
}

updateContact().catch((err) => {
  console.error(err)
  process.exit(1)
})
