#!/bin/sh
# Ejecutar dentro del contenedor db, sin escrituras simultáneas en el aula.
set -eu
tempdb=academia_prueba_$(date +%s)_$$
createdb -U academia "$tempdb"
trap 'dropdb -U academia "$tempdb"' EXIT
pg_dump -U academia -Fc academia | pg_restore -U academia -d "$tempdb" --exit-on-error
for table in profiles receipts; do
  query="SELECT count(*), md5(string_agg(t::text, ',' ORDER BY t::text)) FROM $table t"
  src=$(psql -U academia -At -d academia -c "$query")
  dst=$(psql -U academia -At -d "$tempdb" -c "$query")
  test "$src" = "$dst"
  echo "$table · ${src%%|*} filas con contenido idéntico"
done
