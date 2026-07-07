#!/bin/bash

echo "🔍 Testing SEO Prerendering on khalidelectronics.co.ke"
echo "======================================================"
echo ""

PRODUCTS=(
  "samsung-galaxy-s26-ultra"
  "iphone-16-pro-max"
  "macbook-air-m4-13-inch"
)

for PRODUCT in "${PRODUCTS[@]}"; do
  echo "Testing: $PRODUCT"
  TITLE=$(curl -s "https://khalidelectronics.co.ke/product/$PRODUCT" | grep -o '<title>[^<]*</title>' | sed 's/<title>//;s/<\/title>//')
  
  if [[ $TITLE == *"Shop Smartphones, Laptops"* ]]; then
    echo "  ❌ FAIL: Generic title detected"
    echo "  Title: $TITLE"
  else
    echo "  ✅ PASS: Unique title found"
    echo "  Title: $TITLE"
  fi
  
  # Check for JSON-LD
  if curl -s "https://khalidelectronics.co.ke/product/$PRODUCT" | grep -q 'type="application/ld+json"'; then
    echo "  ✅ JSON-LD schema present"
  else
    echo "  ❌ JSON-LD schema missing"
  fi
  
  echo ""
done

echo "Testing static pages..."
for PAGE in "shop" "about" "contact"; do
  TITLE=$(curl -s "https://khalidelectronics.co.ke/$PAGE" | grep -o '<title>[^<]*</title>' | sed 's/<title>//;s/<\/title>//')
  if [ -n "$TITLE" ]; then
    echo "  ✅ /$PAGE: $TITLE"
  else
    echo "  ❌ /$PAGE: No title found"
  fi
done

echo ""
echo "✅ Testing complete!"