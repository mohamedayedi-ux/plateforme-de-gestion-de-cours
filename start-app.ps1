# Script de lancement complet - Backend + Frontend
# REQUIS: PostgreSQL et Redis doivent être installés et en cours d'exécution

Write-Host "🚀 Lancement de Classroom Companion (Complet)..." -ForegroundColor Cyan

# Vérifier PostgreSQL
Write-Host "🔍 Vérification PostgreSQL..." -ForegroundColor Yellow
try {
    $pgStatus = Get-Service -Name postgresql* -ErrorAction SilentlyContinue
    if ($pgStatus) {
        Write-Host "✅ PostgreSQL détecté" -ForegroundColor Green
    } else {
        Write-Host "❌ PostgreSQL non détecté. Installez-le d'abord!" -ForegroundColor Red
        Write-Host "   Téléchargez depuis: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "⚠️  Impossible de vérifier PostgreSQL" -ForegroundColor Yellow
}

# Vérifier Redis
Write-Host "🔍 Vérification Redis..." -ForegroundColor Yellow
try {
    $redisStatus = Get-Service -Name Redis -ErrorAction SilentlyContinue
    if ($redisStatus) {
        Write-Host "✅ Redis détecté" -ForegroundColor Green
    } else {
        Write-Host "❌ Redis non détecté. Installez-le d'abord!" -ForegroundColor Red
        Write-Host "   Téléchargez depuis: https://github.com/microsoftarchive/redis/releases" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "⚠️  Impossible de vérifier Redis" -ForegroundColor Yellow
}

# Démarrer Backend
Write-Host ""
Write-Host "🔧 Démarrage du Backend..." -ForegroundColor Cyan
Set-Location "g:\Projets Personels\platforme de gestion de cours\apps\backend"

Write-Host "📦 Génération Prisma Client..." -ForegroundColor Yellow
npx prisma generate

Write-Host "🗄️  Exécution des migrations..." -ForegroundColor Yellow
npx prisma migrate dev --name init

Write-Host "🚀 Lancement du serveur backend..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'g:\Projets Personels\platforme de gestion de cours\apps\backend'; npm run start:dev"

Start-Sleep -Seconds 5

# Démarrer Frontend
Write-Host ""
Write-Host "🎨 Démarrage du Frontend..." -ForegroundColor Cyan
Set-Location "g:\Projets Personels\platforme de gestion de cours\apps\frontend"

Write-Host "🚀 Lancement du serveur frontend..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'g:\Projets Personels\platforme de gestion de cours\apps\frontend'; npm run dev"

Write-Host ""
Write-Host "✅ Application lancée!" -ForegroundColor Green
Write-Host ""
Write-Host "📍 URLs:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "   Backend:  http://localhost:3000" -ForegroundColor White
Write-Host "   API Docs: http://localhost:3000/api/docs" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  N'oubliez pas de configurer Google OAuth dans .env!" -ForegroundColor Yellow
Write-Host "   Voir: docs\GOOGLE_OAUTH_SETUP.md" -ForegroundColor Yellow
