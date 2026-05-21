@echo off
charset UTF-8
title Assistant d'installation ARC HUD
cls

echo =======================================================
echo        ASSISTANT D'INSTALLATION AUTOMATIQUE
echo =======================================================
echo.

:: 1. Vérification de la présence de Node.js
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Node.js n'est pas détecté sur votre système.
    echo [*] Téléchargement de Node.js LTS en cours...
    
    :: Télécharge l'installateur MSI officiel de Node.js (Version LTS)
    powershell -Command "Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.11.1/node-v20.11.1-x64.msi' -OutFile 'node_installer.msi'"
    
    if not exist node_installer.msi (
        echo [X] Erreur lors du téléchargement de Node.js. Vérifiez votre connexion.
        pause
        exit
    )

    echo [*] Installation de Node.js en arrière-plan...
    echo [!] Une fenêtre de validation Windows peut apparaître.
    :: Installe proprement Node.js en mode passif
    msiexec /i node_installer.msi /passive /norestart
    
    echo [*] Nettoyage du fichier temporaire...
    del node_installer.msi

    echo.
    echo =======================================================
    echo [^!] NODE.JS A ÉTÉ INSTALLÉ AVEC SUCCÈS.
    echo [^!] Afin de prendre en compte l'installation, 
    echo [^!] veuillez FERMER cette fenêtre et RELANCER install.bat.
    echo =======================================================
    pause
    exit
) else (
    echo [V] Node.js est déjà installé sur cette machine.
)

echo.
echo =======================================================
echo      INSTALLATION DES DÉPENDANCES DU PROJET
echo =======================================================
echo.

:: 2. Initialisation du package.json si absent
if not exist package.json (
    echo [*] Création du fichier de configuration package.json...
    call npm init -y >nul
)

:: 3. Installation des modules requis
echo [*] Installation de Electron, Express et Cors...
echo [*] Cette opération peut prendre un moment selon votre connexion...
echo.

call npm install electron express cors --save

if %errorlevel% eq 0 (
    echo.
    echo =======================================================
    echo [V] INSTALLATION TERMINÉE AVEC SUCCÈS !
    echo [*] Vous pouvez maintenant lancer votre HUD avec votre script .bat habituel.
    echo =======================================================
) else (
    echo.
    echo [X] Une erreur est survenue durant l'installation des dépendances.
)

pause
exit