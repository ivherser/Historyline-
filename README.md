# Historyline

Juego web de línea de tiempo de eventos históricos, variante de Hitster:
en vez de canciones, se colocan eventos por año. Versión visible **v1.1**
(criterio 1.\<nº de PR\>).

## Cómo se juega

- Cada carta muestra la **descripción de un evento sin su año**. Hay que
  colocarla en el hueco correcto de la línea de tiempo con los botones
  «Colocar aquí». Al revelar se muestra el año, el título y un dato corto.
- Los años anteriores a Cristo se guardan como negativos y se muestran
  como «a. C.»; la ordenación funciona igual.
- **Modo clásico:** cada jugador construye su propia línea por turnos,
  empezando con una carta revelada. Gana quien primero llegue a
  5, 8 o 10 cartas (a elegir al crear la sala).
- **Modo competitivo:** misma lista de eventos y una única línea de tiempo
  compartida, sin turnos. El primero que acierte la posición se lleva el
  punto y la carta entra en la línea; quien falla queda bloqueado en esa
  carta hasta la siguiente, y si fallan todos la carta se descarta
  revelando el año. Gana quien primero llegue a 5, 8 o 10 aciertos.
  Tras el revelado avanza solo a los 6 segundos o con el botón
  «Siguiente carta».

## Categorías

Al crear la sala se puede filtrar el catálogo por:

- **Época:** Antigüedad, Edad Media, Edad Moderna, siglo XIX, siglo XX,
  siglo XXI.
- **Tema:** guerras, ciencia e inventos, arte y cultura, política,
  deporte, exploraciones.
- **Ámbito:** España, Europa (fuera de España) o mundo (fuera de Europa).

Cada opción muestra cuántos eventos tiene. Si los filtros dejan menos de
12 eventos, no se puede crear la sala y hay que ampliar las categorías.

El catálogo inicial tiene **100 eventos** conocidos, mezcla de historia de
España y mundial, en `src/data/catalog.json`: título, descripción de una
frase sin revelar el año, dato de revelado, año, época, tema y ámbito.
Si un evento abarca varios años se usa el año de inicio o el más citado,
y se dice en el dato.

## Salas entre móviles (Supabase)

- Sala con código de 5 caracteres y enlace para compartir (`?sala=ABCDE`):
  quien abre el enlace entra directamente a unirse con el código puesto.
  El nombre sugerido en los campos de nombre es «Mina Harker».
- El estado completo de la sala se guarda como `jsonb` en la tabla propia
  **`historyline_rooms`** (separada de las salas de Hitster), con número de
  versión anti-pisadas: cada cambio se condiciona a la versión leída y se
  reintenta sobre el estado fresco, así en el modo competitivo solo cuenta
  el primer acierto válido y llegar tarde no penaliza.
- Sincronización por realtime de Supabase, con sondeo de respaldo cada
  5 segundos. Al recargar, cada jugador recupera su sitio y la última sala
  se reabre. Solo el anfitrión empieza la partida; si sale de la sala de
  espera, el mando pasa al siguiente. Al terminar, el anfitrión puede
  volver a la sala de espera con el mismo código.
- Limitación conocida: el estado viaja entero a todos los clientes,
  incluido el año de la carta actual; la interfaz no lo muestra hasta el
  revelado, pero podría mirarse en las herramientas del navegador.
- **Sin variables de entorno**, la app funciona en modo demo local: varios
  jugadores por turnos en el mismo dispositivo (en competitivo, pasando el
  dispositivo a quien intenta).

## Puesta en marcha

1. **Supabase:** en el proyecto, SQL Editor → New query, pegar entero
   `supabase/schema.sql` y Run. Crea la tabla `historyline_rooms` con RLS
   y políticas permisivas para `anon` (leer, crear y actualizar salas; no
   borrar) y la añade a la publicación de realtime. Es idempotente.
2. **Vercel:** importar el repo (framework Vite, build `npm run build`,
   salida `dist/`) y poner en Settings → Environment Variables, en
   Production:
   - `VITE_SUPABASE_URL` — URL del proyecto de Supabase.
   - `VITE_SUPABASE_ANON_KEY` — clave publicable (`sb_publishable_...`),
     nunca la secreta.
   Después, redesplegar para que las variables entren en el build.
3. En local: copiar `.env.example` a `.env.local` con esos valores, o
   dejarlo sin variables para la demo. `npm install` y `npm run dev`.

## Estructura

- `src/App.tsx` — pantallas y lógica de partida (clásico y competitivo,
  online y demo).
- `src/data/catalog.json` — los 100 eventos.
- `src/services/roomService.ts` — catálogo, filtros y códigos de sala.
- `src/services/supabaseRoom.ts` — crear/leer/actualizar salas en
  `historyline_rooms` con control de versión y suscripción realtime.
- `supabase/schema.sql` — tabla, políticas y realtime.
