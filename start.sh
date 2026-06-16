#!/bin/bash
# Script de démarrage du projet StageLink
# Usage: ./start.sh

echo "╔═══════════════════════════════════════╗"
echo "║        Démarrage de StageLink         ║"
echo "╚═══════════════════════════════════════╝"

# Vérifier MariaDB
if [ ! -S /tmp/mysql_run/mysql.sock ]; then
    echo "❌ MariaDB ne tourne pas."
    echo "   Lancez: mariadbd-safe --socket=/tmp/mysql_run/mysql.sock --port=3307 --datadir=/var/lib/mysql &"
    exit 1
fi
echo "✓ MariaDB OK"

# Vérifier les extensions PHP
PHP_EXT="mbstring dom xml xmlwriter simplexml"
for ext in $PHP_EXT; do
    if [ ! -f "/tmp/php_ext/${ext}.so" ]; then
        echo "❌ Extension PHP $ext manquante"
        exit 1
    fi
done
echo "✓ Extensions PHP OK"

# Vérifier Node 22
NODE_BIN="/tmp/node-v22.14.0-linux-x64/bin/node"
if [ ! -f "$NODE_BIN" ]; then
    echo "❌ Node 22 non trouvé dans /tmp/node-v22.14.0-linux-x64"
    exit 1
fi
export PATH="/tmp/node-v22.14.0-linux-x64/bin:$PATH"
echo "✓ Node $(node -v) OK"

PROJECT_DIR="/home/all/Bureau/Staglinks"

echo ""
echo " Démarrage des serveurs..."
echo ""

# Backend (port 8000)
php -d extension=/tmp/php_ext/mbstring.so \
    -d extension=/tmp/php_ext/dom.so \
    -d extension=/tmp/php_ext/xml.so \
    -d extension=/tmp/php_ext/xmlwriter.so \
    -d extension=/tmp/php_ext/simplexml.so \
    -S localhost:8000 \
    -t "$PROJECT_DIR/stagelink-backend/public" 2>/dev/null &
BACKEND_PID=$!
echo "  ✓ Backend API  → http://localhost:8000"

# Frontend (port 5173)
cd "$PROJECT_DIR/stagelink-frontend-final/stagelink-final"
NODE_OPTIONS="--max-old-space-size=2048" nohup node node_modules/vite/bin/vite.js --host 2>/dev/null &
FRONTEND_PID=$!
echo "  ✓ Frontend     → http://localhost:5173"

sleep 3

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║        StageLink est opérationnel !          ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  Frontend : http://localhost:5173             ║"
echo "║  Backend  : http://localhost:8000             ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  Comptes de test :                            ║"
echo "║  Admin    : admin@stagelink.bj / admin1234    ║"
echo "║  Étudiant : hermann@etudiant.bj / password    ║"
echo "║  Entreprise : rh@nextmux.bj / password        ║"
echo "╚══════════════════════════════════════════════╝"
echo ""
echo "  Appuyez sur Ctrl+C pour arrêter."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Arrêté.'" INT TERM
wait
