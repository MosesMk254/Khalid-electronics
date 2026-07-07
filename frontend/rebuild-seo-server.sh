#!/bin/bash

# Automated SEO Prerendering Script for Truehost cPanel
# This script rebuilds product pages with latest data from API
# Run daily via cron job to keep SEO tags updated

# ============================================
# CONFIGURATION - UPDATE THESE PATHS
# ============================================

# Your cPanel username (e.g., khalidel)
CPANEL_USER="yourusername"

# Paths on server
PROJECT_DIR="/home/$CPANEL_USER/Khalid-electronics/frontend"
PUBLIC_HTML="/home/$CPANEL_USER/public_html"
LOG_DIR="/home/$CPANEL_USER/logs"
LOG_FILE="$LOG_DIR/seo-rebuild.log"

# Node.js path (usually auto-detected, but can be set manually)
# NODE_PATH="/usr/local/bin/node"
# NPM_PATH="/usr/local/bin/npm"

# ============================================
# SCRIPT START
# ============================================

# Create log directory if it doesn't exist
mkdir -p "$LOG_DIR"

# Log function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "=========================================="
log "SEO Rebuild Started"
log "=========================================="

# Check if project directory exists
if [ ! -d "$PROJECT_DIR" ]; then
    log "❌ ERROR: Project directory not found: $PROJECT_DIR"
    log "Please update CPANEL_USER in this script"
    exit 1
fi

# Navigate to project directory
cd "$PROJECT_DIR" || {
    log "❌ ERROR: Cannot navigate to $PROJECT_DIR"
    exit 1
}

log "📂 Working directory: $(pwd)"

# Check Node.js is available
if ! command -v node &> /dev/null; then
    log "❌ ERROR: Node.js not found"
    log "Please install Node.js via cPanel or contact Truehost support"
    exit 1
fi

NODE_VERSION=$(node --version)
NPM_VERSION=$(npm --version)
log "✅ Node.js: $NODE_VERSION"
log "✅ npm: $NPM_VERSION"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    log "📦 Installing dependencies..."
    npm install >> "$LOG_FILE" 2>&1
    if [ $? -ne 0 ]; then
        log "❌ ERROR: npm install failed"
        exit 1
    fi
    log "✅ Dependencies installed"
fi

# Run the build
log "🔨 Building with latest products..."
npm run build >> "$LOG_FILE" 2>&1

if [ $? -ne 0 ]; then
    log "❌ ERROR: Build failed"
    log "Check log file: $LOG_FILE"
    
    # Send email notification (optional)
    # echo "SEO rebuild FAILED at $(date). Check logs at $LOG_FILE" | \
    # mail -s "❌ SEO Rebuild Failed" your-email@example.com
    
    exit 1
fi

log "✅ Build completed successfully"

# Sync to public_html (only changed files)
log "📤 Deploying to public_html..."

# Use rsync to copy only changed files
rsync -av --delete \
    --exclude='.git' \
    --exclude='node_modules' \
    --exclude='.env' \
    dist/ "$PUBLIC_HTML/" >> "$LOG_FILE" 2>&1

if [ $? -ne 0 ]; then
    log "❌ ERROR: Deployment failed"
    exit 1
fi

log "✅ Deployment completed"

# Count products
PRODUCT_COUNT=$(find "$PUBLIC_HTML/product" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l)
log "📊 Total products deployed: $PRODUCT_COUNT"

# Verify a sample product
SAMPLE_PRODUCT="samsung-galaxy-s26-ultra"
if [ -f "$PUBLIC_HTML/product/$SAMPLE_PRODUCT/index.html" ]; then
    log "✅ Sample verification: $SAMPLE_PRODUCT exists"
else
    log "⚠️  WARNING: Sample product not found: $SAMPLE_PRODUCT"
fi

# Clean up old build artifacts (optional)
log "🧹 Cleaning up..."
# Remove build cache older than 7 days
find "$PROJECT_DIR/dist" -type f -mtime +7 -delete 2>/dev/null

log "=========================================="
log "SEO Rebuild Completed Successfully"
log "=========================================="
log ""

# Send success email notification (optional)
# echo "SEO rebuild completed successfully at $(date). Total products: $PRODUCT_COUNT" | \
# mail -s "✅ SEO Rebuild Success" your-email@example.com

exit 0
