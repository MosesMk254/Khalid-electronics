#!/bin/bash

echo "🔨 Building production version..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo ""
    echo "📊 Build statistics:"
    du -sh dist/
    echo ""
    echo "📁 Generated files:"
    ls -lh dist/assets/js/ | head -10
    echo ""
    echo "🧪 Testing production build locally..."
    echo "Run: npm run preview"
    echo "Then open: http://localhost:4173"
else
    echo "❌ Build failed! Check errors above."
    exit 1
fi
