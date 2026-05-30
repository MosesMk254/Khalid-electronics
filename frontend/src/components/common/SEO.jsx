import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

export default function SEO({
  title,
  description,
  url,
  image,
  jsonLdSchema,
  noIndex = false,
}) {
  const location = useLocation();
  const siteTitle = "Khalid Electronics | Best Electronics Store in Kenya";
  const fullTitle = title ? `${title}` : siteTitle;
  const defaultDescription =
    "Shop smartphones, laptops, tablets & electronics in Kenya. Best prices on iPhone, Samsung, MacBook with warranty & fast delivery in Nairobi.";
  const metaDescription = description || defaultDescription;

  // Auto-generate canonical URL from current location if not provided
  // Remove query parameters and hash to prevent duplicate content
  const autoCanonicalUrl = `https://khalidelectronics.co.ke${location.pathname}`;
  const canonicalUrl = url || autoCanonicalUrl;

  const ogImage = image || "https://khalidelectronics.co.ke/og-image.jpg";

  // Determine robots meta tag based on noIndex prop
  const robotsContent = noIndex ? "noindex, nofollow" : "index, follow";

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="Khalid Electronics" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImage} />

      <meta
        name="keywords"
        content="electronics Kenya, smartphones Nairobi, laptops Kenya, iPhone Kenya, Samsung Kenya, MacBook Kenya, tablets Kenya, electronics store Nairobi"
      />
      <meta name="author" content="Khalid Electronics" />
      <meta name="robots" content={robotsContent} />

      <link rel="alternate" hrefLang="en-KE" href={canonicalUrl} />
      <link rel="alternate" hrefLang="en" href={canonicalUrl} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      {jsonLdSchema &&
        (Array.isArray(jsonLdSchema) ? jsonLdSchema : [jsonLdSchema]).map(
          (schema, i) => (
            <script key={i} type="application/ld+json">
              {JSON.stringify(schema)}
            </script>
          ),
        )}
    </Helmet>
  );
}
