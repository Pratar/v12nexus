#!/bin/bash
# V12Nexus Wiki Migration Script
# This script transfers documentation from WIKI/ to GitHub Wiki repository

set -e

echo "🚀 V12Nexus Wiki Migration Script"
echo "=================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
WIKI_REPO_URL="git@github.com:Pratar/v12nexus.wiki.git"
WIKI_DIR="wiki-repo"
SOURCE_DIR="WIKI"

echo "📋 Step 1: Cloning Wiki repository..."
if [ -d "$WIKI_DIR" ]; then
    echo "⚠️  Wiki directory already exists. Removing..."
    rm -rf "$WIKI_DIR"
fi

git clone "$WIKI_REPO_URL" "$WIKI_DIR"
cd "$WIKI_DIR"

echo ""
echo "📋 Step 2: Copying documentation files..."

# Copy all markdown files from WIKI/ to wiki-repo/
cp ../$SOURCE_DIR/Home.md ./Home.md
cp ../$SOURCE_DIR/Quick-Start-Guide.md ./Quick-Start-Guide.md
cp ../$SOURCE_DIR/Architecture-Overview.md ./Architecture-Overview.md
cp ../$SOURCE_DIR/API-Documentation.md ./API-Documentation.md
cp ../$SOURCE_DIR/Contributing-Guidelines.md ./Contributing-Guidelines.md
cp ../$SOURCE_DIR/User-Manual.md ./User-Manual.md
cp ../$SOURCE_DIR/Development-Guide.md ./Development-Guide.md

echo ""
echo "📋 Step 3: Creating _Sidebar.md for navigation..."
cat > _Sidebar.md << 'EOF'
# 📚 V12Nexus Wiki

## 🚀 Getting Started
* [🏠 Home](Home)
* [🚀 Quick Start Guide](Quick-Start-Guide)
* [🏗️ Architecture Overview](Architecture-Overview)

## 📖 Documentation
* [📖 API Documentation](API-Documentation)
* [👤 User Manual](User-Manual)
* [🔧 Development Guide](Development-Guide)

## 🤝 Community
* [🤝 Contributing Guidelines](Contributing-Guidelines)

## 📊 Project Management
* [📊 Project Backlog](https://github.com/Pratar/v12nexus/blob/main/PROJECT_BACKLOG.md)
* [🚀 Deployment Guide](https://github.com/Pratar/v12nexus/blob/main/DEPLOYMENT.md)
* [🔒 Security Policy](https://github.com/Pratar/v12nexus/blob/main/SECURITY.md)
EOF

echo ""
echo "📋 Step 4: Creating _Footer.md..."
cat > _Footer.md << 'EOF'
---
**V12Nexus** - Decentralized Reputation Ecosystem | [GitHub](https://github.com/Pratar/v12nexus) | [Issues](https://github.com/Pratar/v12nexus/issues) | [Discussions](https://github.com/Pratar/v12nexus/discussions)

**Version**: 1.0.0 | **Status**: Production Ready | **Last Updated**: October 2025
EOF

echo ""
echo "📋 Step 5: Adding files to git..."
git add .

echo ""
echo "📋 Step 6: Committing changes..."
git commit -m "docs: migrate complete documentation to GitHub Wiki

WIKI MIGRATION COMPLETED:

Documentation Migrated:
- ✅ Home.md: Main wiki page with navigation
- ✅ Quick-Start-Guide.md: Getting started guide
- ✅ Architecture-Overview.md: System architecture
- ✅ API-Documentation.md: Complete API reference
- ✅ Contributing-Guidelines.md: Contribution guide
- ✅ User-Manual.md: User documentation
- ✅ Development-Guide.md: Developer guide

Navigation Created:
- ✅ _Sidebar.md: Wiki navigation sidebar
- ✅ _Footer.md: Wiki footer with links

The complete V12Nexus documentation is now available in GitHub Wiki!"

echo ""
echo "📋 Step 7: Pushing to GitHub Wiki..."
git push origin master

echo ""
echo -e "${GREEN}✅ Migration completed successfully!${NC}"
echo ""
echo -e "${BLUE}📚 Your Wiki is now available at:${NC}"
echo -e "${GREEN}https://github.com/Pratar/v12nexus/wiki${NC}"
echo ""
echo -e "${BLUE}📖 Pages created:${NC}"
echo "  - Home"
echo "  - Quick Start Guide"
echo "  - Architecture Overview"
echo "  - API Documentation"
echo "  - Contributing Guidelines"
echo "  - User Manual"
echo "  - Development Guide"
echo ""
echo -e "${BLUE}🎯 Next steps:${NC}"
echo "  1. Visit https://github.com/Pratar/v12nexus/wiki"
echo "  2. Verify all pages are displayed correctly"
echo "  3. Check navigation sidebar"
echo "  4. Share with your team!"
echo ""

cd ..
rm -rf "$WIKI_DIR"

echo -e "${GREEN}🎉 All done! Wiki migration successful!${NC}"
