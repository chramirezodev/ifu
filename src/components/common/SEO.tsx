import Head from 'next/head'
import { useRouter } from 'next/router'
import { useCMS } from '@/context/CMSContext'
import { MARDINI_OG_IMAGE_PATH, resolveOgImageUrl } from '@/lib/cms/ogImage'

interface OpenGraphData {
  site_name: string
  title: string
  description: string
  url: string
  type: string
  image?: string
}

interface TwitterData {
  card: string
  site: string
  title: string
  description: string
  image?: string
}

interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  openGraph?: Partial<OpenGraphData>
  twitter?: Partial<TwitterData>
  noindex?: boolean
}

const SEO = ({
  title,
  description,
  keywords,
  openGraph = {},
  twitter = {},
  noindex = false,
}: SEOProps) => {
  const router = useRouter()
  const { seo, siteSettings } = useCMS()

  const defaultMetaTags = {
    siteName: seo.siteName,
    title: seo.defaultTitle,
    description: seo.defaultDescription,
    keywords: seo.keywords,
    image: resolveOgImageUrl(seo.ogImageUrl || MARDINI_OG_IMAGE_PATH),
    twitterHandle: seo.twitterHandle || '@mardinilawfirm',
  }

  const isEnglish = router.locale === 'en'
  const resolvedTitle = title || defaultMetaTags.title
  const resolvedDescription = description || defaultMetaTags.description
  const resolvedKeywords = keywords || defaultMetaTags.keywords
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mardinilawfirm.com').replace(/\/$/, '')
  const path = router.asPath.split(/[?#]/)[0] || '/'
  const esUrl = `${baseUrl}${path}`
  const enUrl = `${baseUrl}/en${path === '/' ? '' : path}`
  const url = isEnglish ? enUrl : esUrl
  const resolvedImage = resolveOgImageUrl(
    openGraph.image || defaultMetaTags.image,
  )
  const imagePath = resolvedImage.startsWith('http')
    ? resolvedImage
    : `${baseUrl}${resolvedImage.startsWith('/') ? '' : '/'}${resolvedImage}`

  const ogData: OpenGraphData = {
    site_name: defaultMetaTags.siteName,
    title: resolvedTitle,
    description: resolvedDescription,
    url,
    type: 'website',
    ...openGraph,
    // Imagen resuelta al final: evita logo viejo desde CMS/openGraph.
    image: imagePath,
  }

  const twitterData: TwitterData = {
    card: 'summary_large_image',
    site: defaultMetaTags.twitterHandle,
    title: resolvedTitle,
    description: resolvedDescription,
    ...twitter,
    image: imagePath,
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    name: siteSettings.firmName || 'Mardini Law Firm',
    description: resolvedDescription,
    url: baseUrl,
    logo: `${baseUrl}/images/Logos/mardini-logo.png`,
    image: ogData.image || `${baseUrl}/images/Logos/mardini-logo.png`,
    telephone: siteSettings.phone || '+1-954-803-4274',
    email: siteSettings.email || 'info@mardinilawfirm.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteSettings.address || '7224 NW 116th Way',
      addressLocality: 'Parkland',
      addressRegion: 'FL',
      postalCode: '33076',
      addressCountry: 'US',
    },
    founder: {
      '@type': 'Person',
      name: siteSettings.founder || 'Roger Mardini',
      jobTitle: 'Attorney at Law',
    },
    serviceType: 'Immigration Law',
    areaServed: 'United States',
    availableLanguage: ['Spanish', 'English'],
  }

  return (
    <Head>
      <title>{resolvedTitle}</title>
      <meta name="description" content={resolvedDescription} />
      <meta name="keywords" content={resolvedKeywords} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="canonical" href={url} />
      <link rel="alternate" hrefLang="es" href={esUrl} />
      <link rel="alternate" hrefLang="en" href={enUrl} />
      <link rel="alternate" hrefLang="x-default" href={esUrl} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <meta property="og:site_name" content={ogData.site_name} />
      <meta property="og:title" content={ogData.title} />
      <meta property="og:description" content={ogData.description} />
      <meta property="og:url" content={ogData.url} />
      <meta property="og:type" content={ogData.type} />
      {ogData.image && <meta property="og:image" content={ogData.image} />}
      {ogData.image && <meta property="og:image:secure_url" content={ogData.image} />}
      {ogData.image && <meta property="og:image:alt" content={resolvedTitle} />}
      <meta property="og:locale" content={isEnglish ? 'en_US' : 'es_US'} />
      <meta property="og:locale:alternate" content={isEnglish ? 'es_US' : 'en_US'} />

      <meta name="twitter:card" content={twitterData.card} />
      <meta name="twitter:site" content={twitterData.site} />
      <meta name="twitter:title" content={twitterData.title} />
      <meta name="twitter:description" content={twitterData.description} />
      {twitterData.image && <meta name="twitter:image" content={twitterData.image} />}

      <link rel="icon" href="/favicon.ico" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
      <link rel="manifest" href="/site.webmanifest" />
    </Head>
  )
}

export default SEO
