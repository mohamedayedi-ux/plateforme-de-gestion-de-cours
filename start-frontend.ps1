# Script de lancement automatique - Frontend uniquement
# Le backend nécessite PostgreSQL et Redis

Write-Host "🚀 Lancement du Frontend Classroom Companion..." -ForegroundColor Cyan

Set-Location "g:\Projets Personels\platforme de gestion de cours\apps\frontend"

Write-Host "📦 Installation des dépendances (si nécessaire)..." -ForegroundColor Yellow
npm install

Write-Host "🎨 Démarrage du serveur frontend..." -ForegroundColor Green
npm run dev

Write-Host ""
Write-Host "✅ Frontend accessible sur: http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "⚠️  ATTENTION: Le backend n'est pas démarré" -ForegroundColor Yellow
Write-Host "Pour utiliser l'application complète, vous devez:" -ForegroundColor Yellow
Write-Host "  1. Installer PostgreSQL et Redis" -ForegroundColor Yellow
Write-Host "  2. Configurer Google OAuth (.env)" -ForegroundColor Yellow
Write-Host "  3. Lancer le backend: cd apps\backend && npm run start:dev" -ForegroundColor Yellow
