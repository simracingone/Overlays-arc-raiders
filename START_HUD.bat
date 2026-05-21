@echo off
title ARC RAIDERS HUD
echo Chargement...
:: Vérifie si node_modules existe, sinon installe
if not exist node_modules (
    echo Installation des composants...
    call npm install
)
:: Lance Electron et l'Admin
start /b npm start
timeout /t 3
start admin.html
exit