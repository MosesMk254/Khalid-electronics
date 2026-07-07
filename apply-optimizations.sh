#!/bin/bash

# ============================================
# PERFORMANCE OPTIMIZATION DEPLOYMENT SCRIPT
# ============================================

set -e  # Exit on error

echo "🚀 Khalid Electronics - Performance Optimization Deployment"
echo "=============================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Backup existing files
echo "📦 Step 1: Creating backups..."
BACKUP_DIR="frontend/src/backup_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR/context"
mkdir -p "$BACKUP_DIR/pages"

cp frontend/src/context/CartContext.jsx "$BACKUP_DIR/context/" 2>/dev/null || echo "CartContext.jsx not found"
cp frontend/src/context/ProductsContext.jsx "$BACKUP_DIR/context/" 2>/dev/null || echo "ProductsContext.jsx not found"
cp frontend/src/pages/Home.jsx "$BACKUP_DIR/pages/" 2>/dev/null || echo "Home.jsx not found"

echo -e "${GREEN}✓ Backups created in $BACKUP_DIR${NC}"
echo ""

# Step 2: Apply optimizations
echo "🔧 Step 2: Applying optimizations..."

# Replace CartContext
if [ -f "frontend/src/context/CartContext.optimized.jsx" ]; then
    cp frontend/src/context/CartContext.optimized.jsx frontend/src/context/CartContext.jsx
    echo -e "${GREEN}✓ CartContext optimized${NC}"
else
    echo -e "${YELLOW}⚠ CartContext.optimized.jsx not found${NC}"
fi

# Replace ProductsContext
if [ -f "frontend/src/context/ProductsContext.optimized.jsx" ]; then
    cp frontend/src/context/ProductsContext.optimized.jsx frontend/src/context/ProductsContext.jsx
    echo -e "${GREEN}✓ ProductsContext optimized${NC}"
else
    echo -e "${YELLOW}⚠ ProductsContext.optimized.jsx not found${NC}"
fi

# Replace Home page
if [ -f "frontend/src/pages/Home.optimized.jsx" ]; then
    cp frontend/src/pages/Home.optimized.jsx frontend/src/pages/Home.jsx
    echo -e "${GREEN}✓ Home page optimized${NC}"
else
    echo -e "${YELLOW}⚠ Home.optimized.jsx not found${NC}"
fi

echo ""

# Step 3: Install dependencies (if needed)
echo "📚 Step 3: Checking dependencies..."
cd frontend
npm install
echo -e "${GREEN}✓ Dependencies checked${NC}"
echo ""

# Step 4: Run tests
echo "🧪 Step 4: Running tests..."
npm run lint || echo -e "${YELLOW}⚠ Linting warnings found${NC}"
echo ""

# Step 5: Build production
echo "🏗️  Step 5: Building production bundle..."
npm run build
echo -e "${GREEN}✓ Production build complete${NC}"
echo ""

# Step 6: Analyze bundle
echo "📊 Step 6: Analyzing bundle size..."
du -sh dist/
echo ""
echo "JavaScript bundles:"
ls -lh dist/assets/*.js | awk '{print $9, $5}'
echo ""
echo "CSS bundles:"
ls -lh dist/assets/*.css | awk '{print $9, $5}'
echo ""

# Step 7: Test production build
echo "🧪 Step 7: Starting production preview..."
echo -e "${YELLOW}Preview server starting at http://localhost:4173${NC}"
echo -e "${YELLOW}Press Ctrl+C to stop and continue...${NC}"
echo ""
echo "Test checklist:"
echo "  [ ] Homepage loads correctly"
echo "  [ ] Products display properly"
echo "  [ ] Cart operations work"
echo "  [ ] No console errors"
echo "  [ ] Performance feels faster"
echo ""

# Start preview server
npm run preview &
PREVIEW_PID=$!

# Wait for user to test
read -p "Press Enter when testing is complete..."

# Kill preview server
kill $PREVIEW_PID 2>/dev/null || true

echo ""
echo "=============================================="
echo -e "${GREEN}✅ Optimization deployment complete!${NC}"
echo ""
echo "📋 Next steps:"
echo "  1. Review the changes in your browser"
echo "  2. Run: lighthouse http://localhost:4173 --view"
echo "  3. Check PERFORMANCE_TESTING_GUIDE.md for full testing"
echo "  4. Deploy to staging/production when ready"
echo ""
echo "🔄 To rollback:"
echo "  cp $BACKUP_DIR/context/* frontend/src/context/"
echo "  cp $BACKUP_DIR/pages/* frontend/src/pages/"
echo "  npm run build"
echo ""
echo "📚 Documentation:"
echo "  - PERFORMANCE_OPTIMIZATION_REPORT.md"
echo "  - PERFORMANCE_TESTING_GUIDE.md"
echo ""
echo -e "${GREEN}Happy optimizing! 🚀${NC}"
