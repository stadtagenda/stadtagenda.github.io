#!/bin/sh
# Baut die statische Seite nach _site/ (siehe sammler/bauen.js)
exec node "$(dirname "$0")/sammler/bauen.js"
