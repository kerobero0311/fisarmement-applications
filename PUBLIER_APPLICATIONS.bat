@echo off
rem Publie le code de l'application FISARMEMENT sur GitHub (dépôt public kerobero0311/fisarmement-applications).
rem GitHub Actions construit alors Windows (.exe), macOS (.dmg), Linux (AppImage, .deb) et Android (.apk)
rem et les met en téléchargement dans les « Releases ». Relançable sans risque.
setlocal EnableExtensions
chcp 65001 >nul
title FISARMEMENT - publication des applications
rem Rangé dans Projects\FISARMEMENT\applications depuis le 04/12/2026 : _commun est deux niveaux au-dessus.
if exist "%~dp0..\..\_commun\lib\chemins.bat" (call "%~dp0..\..\_commun\lib\chemins.bat") else if exist "%~dp0..\_commun\lib\chemins.bat" call "%~dp0..\_commun\lib\chemins.bat"
cd /d "%~dp0" || (echo Dossier introuvable & pause & exit /b 1)
for %%c in (git gh) do where %%c >nul 2>&1 || (echo  [ERREUR] %%c absent : GESTION_PROJETS.bat puis O. & pause & exit /b 1)
if not exist ".github\workflows" mkdir ".github\workflows"
copy /y "deploiement\release.yml" ".github\workflows\release.yml" >nul
call gh auth status >nul 2>&1 || call gh auth login --web --git-protocol https
if not exist ".git" (git init -b main >nul & echo  dépôt Git créé.)
git add -A
git commit -m "FISARMEMENT : applications de bureau et Android" >nul 2>&1 && echo  modifications enregistrées. || echo  rien de nouveau à enregistrer.
git remote get-url origin >nul 2>&1 || (
  call gh repo view kerobero0311/fisarmement-applications >nul 2>&1 && git remote add origin https://github.com/kerobero0311/fisarmement-applications.git || call gh repo create kerobero0311/fisarmement-applications --public --description "Applications FISARMEMENT (Windows, macOS, Linux, Android)" --source . --remote origin
)
git push -u origin main || (echo  [ERREUR] envoi impossible. & pause & exit /b 1)
for /f "usebackq delims=" %%v in (`node -p "require('./package.json').version"`) do set "VER=v%%v"
git rev-parse "%VER%" >nul 2>&1 || git tag "%VER%"
git push origin "%VER%" 2>nul
echo.
echo  [OK] Code envoyé, version %VER%. GitHub construit les applications (15 à 25 min) :
echo       https://github.com/kerobero0311/fisarmement-applications/actions
echo  Téléchargements ensuite : https://github.com/kerobero0311/fisarmement-applications/releases/latest
start "" "https://github.com/kerobero0311/fisarmement-applications/actions"
pause
endlocal
