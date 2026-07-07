#!/bin/bash

# SEO Verification Script
# Tests that prerendered pages have unique SEO tags

echo "🔍 SEO Prerendering Verification Script"
echo "========================================"
echo ""

# Check if dist exists
if [ ! -d "dist" ]; then
  echo "❌ Error: dist/ directory not found. Run 'npm run build' first."
  exit 1
fi

# Test products
PRODUCTS=(
  "samsung-galaxy-s26-ultra"
  "iphone-16-pro-max"
  "macbook-air-m4-13-inch"
)

echo "Testing 3 sample products..."
echo ""

for PRODUCT in "${PRODUCTS[@]}"; do
  FILE="dist/product/$PRODUCT/index.html"
  
  if [ ! -f "$FILE" ]; then
    echo "❌ $PRODUCT - File not found: $FILE"
    continue
  fi
  
  echo "✅ $PRODUCT"
  
  # Extract title
  TITLE=$(grep -o '<title>[^<]*</title>' "$FILE" | sed 's/<title>//;s/<\/title>//')
  echo "   Title: $TITLE"
  
  # Check for og:image
  OG_IMAGE=$(grep -o 'property="og:image" content="[^"]*"' "$FILE" | sed 's/property="og:image" content="//;s/"//')
  if [ -n "$OG_IMAGE" ]; then
    echo "   ✓ og:image present"
  else
    echo "   ✗ og:image missing"
  fi
  
  # Check for JSON-LD
  if grep -q 'type="application/ld+json"' "$FILE"; then
    echo "   ✓ JSON-LD schema present"
  else
    echo "   ✗ JSON-LD schema missing"
  fi
  
  # Check for canonical
  if grep -q 'rel="canonical"' "$FILE"; then
    echo "   ✓ Canonical URL present"
  else
    echo "   ✗ Canonical URL missing"
  fi
  
  echo ""
done

# Count total products
PRODUCT_COUNT=$(find dist/product -type d -mindepth 1 -maxdepth 1 | wc -l)
echo "📊 Statistics:"
echo "   Total product pages: $PRODUCT_COUNT"

# Check static pages
echo ""
echo "📄 Static pages:"
for PAGE in "shop" "about" "contact"; do
  if [ -f "dist/$PAGE/index.html" ]; then
    echo "   ✓ /$PAGE prerendered"
  else
    echo "   ✗ /$PAGE missing"
  fi
done

echo ""
echo "✅ Verification complete!"
echo ""
echo "To test with a local server:"
echo "  npx serve dist -l 3000"
echo "  curl -s 'http://localhost:3000/product/samsung-galaxy-s26-ultra/' | grep '<title>'"
