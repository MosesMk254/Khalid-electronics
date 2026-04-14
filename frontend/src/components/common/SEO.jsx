import { Helmet } from "react-helmet-async";

export default function SEO({ title, description, url, image, jsonLdSchema }) {
  const siteTitle = "Khalid Electronics - Premium Electronics Store in Kenya";
  const fullTitle = title ? `${title}` : siteTitle;
  const defaultDescription = "Shop the latest smartphones, laptops, tablets, and electronics in Kenya. Best prices on iPhone, Samsung, MacBook and more with warranty and fast delivery in Nairobi.";
  const metaDescription = description || defaultDescription;
  const canonicalUrl = url || "https://www.khalidelectronics.co.ke";
  const ogImage = image || "https://www.khalidelectronics.co.ke/og-image.jpg";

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
      
      <meta name="keywords" content="electronics Kenya, smartphones Nairobi, laptops Kenya, iPhone Kenya, Samsung Kenya, MacBook Kenya, tablets Kenya, electronics store Nairobi" />
      <meta name="author" content="Khalid Electronics" />
      <meta name="robots" content="index, follow" />
      
      {jsonLdSchema && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLdSchema)}
        </script>
      )}
    </Helmet>
  );
}
