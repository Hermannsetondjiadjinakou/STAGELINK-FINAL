@echo off
setlocal enabledelayedexpansion

echo ================================================
echo         Demarrage de StageLink (Windows)
echo ================================================

REM ----------------------------------------------------
REM Configuration - adapte ces chemins si besoin
REM ----------------------------------------------------
set "PROJECT_DIR=C:\Users\ASUS\Desktop\Staglinks"
set "XAMPP_MYSQL_BIN=C:\xampp\mysql\bin"
set "MYSQL_DATADIR=C:\xampp\mysql\data"

REM ----------------------------------------------------
REM 1. Verifier / demarrer MariaDB (mysqld.exe de XAMPP)
REM ----------------------------------------------------
echo.
echo [1/4] Verification de MariaDB...

tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I "mysqld.exe" >NUL
if errorlevel 1 (
    echo   MariaDB n'est pas demarre. Lancement en cours...
    start "MariaDB (StageLink)" "%XAMPP_MYSQL_BIN%\mysqld.exe" --datadir="%MYSQL_DATADIR%"
    timeout /t 5 /nobreak >NUL
) else (
    echo   OK - MariaDB tourne deja.
)

REM ----------------------------------------------------
REM 2. Verifier PHP
REM ----------------------------------------------------
echo.
echo [2/4] Verification de PHP...
where php >NUL 2>NUL
if errorlevel 1 (
    echo   ERREUR : php.exe introuvable dans le PATH.
    pause
    exit /b 1
)
echo   OK - PHP detecte.

REM ----------------------------------------------------
REM 3. Verifier Node
REM ----------------------------------------------------
echo.
echo [3/4] Verification de Node...
where node >NUL 2>NUL
if errorlevel 1 (
    echo   ERREUR : node.exe introuvable dans le PATH.
    pause
    exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo   OK - Node %%v detecte.

REM ----------------------------------------------------
REM 4. Lancer Backend (Laravel) + Frontend (Vite)
REM ----------------------------------------------------
echo.
echo [4/4] Demarrage des serveurs...
echo.

REM Backend Laravel sur le port 8000
start "StageLink Backend" cmd /k "cd /d "%PROJECT_DIR%\stagelink-backend" && php -S localhost:8000 -t public"
echo   - Backend API   -^> http://localhost:8000

REM Frontend Vite sur le port 5173
start "StageLink Frontend" cmd /k "cd /d "%PROJECT_DIR%\stagelink-frontend-final\stagelink-final" && npm run dev"
echo   - Frontend      -^> http://localhost:5173

timeout /t 3 /nobreak >NUL

echo.
echo ================================================
echo       StageLink est en cours de demarrage !
echo ================================================
echo   Frontend  : http://localhost:5173
echo   Backend   : http://localhost:8000
echo ------------------------------------------------
echo   Comptes de test :
echo   Admin       : admin@stagelink.bj / admin1234
echo   Etudiant    : hermann@etudiant.bj / password
echo   Entreprise  : rh@nextmux.bj / password
echo ================================================
echo.
echo   Deux nouvelles fenetres se sont ouvertes (Backend et Frontend).
echo   Ferme-les pour arreter les serveurs.
echo.
pause
