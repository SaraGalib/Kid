#!/bin/bash
# ─────────────────────────────────────────────────────────────
# KidLink — GitHub Setup & Push Script
# Run this from the root of the kidlink/ folder
# ─────────────────────────────────────────────────────────────

set -e  # stop on any error

echo ""
echo "🚀 KidLink GitHub Setup"
echo "────────────────────────"

# 1. Check Git is installed
if ! command -v git &> /dev/null; then
  echo "❌ Git is not installed. Download it from https://git-scm.com"
  exit 1
fi
echo "✅ Git found: $(git --version)"

# 2. Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Download from https://nodejs.org (v20+)"
  exit 1
fi
echo "✅ Node found: $(node --version)"

# 3. Initialize Git repo (if not already done)
if [ ! -d ".git" ]; then
  git init
  echo "✅ Git repository initialized"
else
  echo "✅ Git repository already exists"
fi

# 4. Set your GitHub details
# ──────────────────────────────────────────────────
# EDIT THESE TWO LINES before running:
GITHUB_USERNAME="your-github-username"
REPO_NAME="kidlink"
# ──────────────────────────────────────────────────

echo ""
echo "📋 GitHub username: $GITHUB_USERNAME"
echo "📋 Repo name: $REPO_NAME"
echo ""

# 5. Create the repo on GitHub (requires GitHub CLI)
if command -v gh &> /dev/null; then
  echo "Creating GitHub repo with GitHub CLI..."
  gh repo create "$REPO_NAME" --public --description "KidLink — Safe community platform for kids" --confirm 2>/dev/null || echo "Repo may already exist, continuing..."
  echo "✅ GitHub repo ready"
else
  echo "⚠️  GitHub CLI not found."
  echo "   → Go to https://github.com/new"
  echo "   → Create a repo named: $REPO_NAME"
  echo "   → Leave it empty (no README)"
  echo "   → Then press ENTER to continue..."
  read -r
fi

# 6. Copy .env.example to .env.local as a reminder
if [ ! -f ".env.local" ]; then
  cp .env.example .env.local
  echo "✅ Created .env.local — fill in your real keys before running"
fi

# 7. Stage all files
git add .
echo "✅ All files staged"

# 8. Initial commit
git commit -m "🚀 Initial commit — KidLink platform

Full-stack kid-safe community platform:
- React 18 frontend with Vite + Tailwind
- Node.js + Express + Socket.io backend
- PostgreSQL + Redis
- AWS CDK infrastructure (ECS, RDS, ElastiCache, CloudFront)
- Amazon Chime SDK (video calls + screen share)
- Stripe (Apple Pay + Google Pay)
- AWS Rekognition + Comprehend content safety
- Amazon Cognito auth (parent + kid pools)
- Community system with leaderboard + story ranking
- Parent dashboard with safety monitoring
- Character selection (12 avatars)

Built for Saudi Vision 2030 / Kids 6-14"

echo "✅ Initial commit created"

# 9. Set remote origin
REMOTE_URL="https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
if git remote get-url origin &> /dev/null; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi
echo "✅ Remote set to: $REMOTE_URL"

# 10. Push to GitHub
git branch -M main
git push -u origin main

echo ""
echo "────────────────────────────────────────────────"
echo "✅ KidLink is on GitHub!"
echo "🔗 https://github.com/$GITHUB_USERNAME/$REPO_NAME"
echo ""
echo "Next steps:"
echo "  1. Fill in .env.local with your real API keys"
echo "  2. Run: npm run install:all"
echo "  3. Run: npm run docker:up   (starts everything locally)"
echo "  4. Open: http://localhost:5173"
echo "────────────────────────────────────────────────"
