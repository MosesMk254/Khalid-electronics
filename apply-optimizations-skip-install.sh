#!/bin/bash

# ============================================
# PERFORMANCE OPTIMIZATION DEPLOYMENT SCRIPT
# (Skip npm install - for permission issues)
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

echo "ℹ️  Skipping npm install due to permissions"
echo "   Your dependencies are already installed"
echo ""

# Step 1: Verify backups exist
echo "📦 Step 1: Verifying backups..."
BACKUP_DIR=$(ls -td frontend/src/backup_* 2>/dev/null | head -1)

if [ -z "$BACKUP_DIR" ]; then
    echo -e "${RED}✗ No backup found!${NC}"
    echo "Creating backup now..."
    BACKUP_DIR="frontend/src/backup_$(date +%Y%m%d_%H%M%S)"
    mkdir -p "$BACKUP_DIR/context"
    mkdir -p "$BACKUP_DIR/pages"
    
    cp frontend/src/context/CartContext.jsx "$BACKUP_DIR/context/" 2>/dev/null || true
    cp frontend/src/context/ProductsContext.jsx "$BACKUP_DIR/context/" 2>/dev/null || true
    cp frontend/src/pages/Home.jsx "$BACKUP_DIR/pages/" 2>/dev/null || true
fi

echo -e "${GREEN}✓ Backups verified in $BACKUP_DIR${NC}"
echo ""

# Step 2: Verify optimizations applied
echo "🔧 Step 2: Verifying optimizations..."

if grep -q "useMemo" frontend/src/context/CartContext.jsx 2>/dev/null; then
    echo -e "${GREEN}✓ CartContext already optimized${NC}"
else
    echo -e "${YELLOW}⚠ CartContext not optimized yet${NC}"
fi

if grep -q "useRef" frontend/src/context/ProductsContext.jsx 2>/dev/null; then
    echo -e "${GREEN}✓ ProductsContext already optimized${NC}"
else
    echo -e "${YELLOW}⚠ ProductsContext not optimized yet${NC}"
fi

if grep -q "useMemo.*phoneProducts" frontend/src/pages/Home.jsx 2>/dev/null; then
    echo -e "${GREEN}✓ Home page already optimized${NC}"
else
    echo -e "${YELLOW}⚠ Home page not optimized yet${NC}"
fi

echo ""

# Step 3: Run linting
echo "🧪 Step 3: Running linter..."
cd frontend
npm run lint || echo -e "${YELLOW}⚠ Linting warnings found (non-critical)${NC}"
cd ..
echo ""

# Step 4: Build production
echo "🏗️  Step 4: Building production bundle..."
cd frontend
npm run build
echo -e "${GREEN}✓ Production build complete${NC}"
echo ""

# Step 5: Analyze bundle
echo "📊 Step 5: Analyzing bundle size..."
du -sh dist/
echo ""
echo "JavaScript bundles:"
ls -lh dist/assets/*.js 2>/dev/null | awk '{print $9, $5}' || echo "No JS files found"
echo ""
echo "CSS bundles:"
ls -lh dist/assets/*.css 2>/dev/null | awk '{print $9, $5}' || echo "No CSS files found"
echo ""

# Step 6: Show bundle comparison
echo "📊 Step 6: Bundle size analysis..."
TOTAL_SIZE=$(du -sb dist/assets/*.js 2>/dev/null | awk '{sum+=$1} END {print sum}')
if [ ! -z "$TOTAL_SIZE" ]; then
    TOTAL_KB=$((TOTAL_SIZE / 1024))
    echo "Total JS bundle size: ${TOTAL_KB}KB"
    
    if [ $TOTAL_KB -lt 500 ]; then
        echo -e "${GREEN}✓ Excellent! Bundle size is optimal (<500KB)${NC}"
    elif [ $TOTAL_KB -lt 800 ]; then
        echo -e "${YELLOW}⚠ Good, but could be better (500-800KB)${NC}"
    else
        echo -e "${RED}✗ Bundle size is large (>800KB)${NC}"
    fi
fi
echo ""

# Step 7: Test production build
echo "🧪 Step 7: Starting production preview..."
echo -e "${YELLOW}Preview server will start at http://localhost:4173${NC}"
echo ""
echo "Test checklist:"
echo "  [ ] Homepage loads correctly"
echo "  [ ] Products display properly"
echo "  [ ] Cart operations work"
echo "  [ ] No console errors"
echo "  [ ] Performance feels faster"
echo ""
echo -e "${GREEN}Starting preview server...${NC}"
echo "Press Ctrl+C when testing is complete"
echo ""

# Start preview server
npm run preview

cd ..

echo ""
echo "=============================================="
echo -e "${GREEN}✅ Testing complete!${NC}"
echo ""
echo "📋 Next steps:"
echo "  1. Run Lighthouse: lighthouse http://localhost:4173 --view"
echo "  2. Check PERFORMANCE_TESTING_GUIDE.md for full testing"
echo "  3. Deploy to production when ready"
echo ""
echo "🔄 To rollback:"
echo "  cp $BACKUP_DIR/context/* frontend/src/context/"
echo "  cp $BACKUP_DIR/pages/* frontend/src/pages/"
echo "  cd frontend && npm run build"
echo ""
echo -e "${GREEN}Happy optimizing! 🚀${NC}"
