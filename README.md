# PouGame Studio 1.0

Editor web para crear juegos en **Lua** (con Fengari), probarlos en un canvas y exportarlos como `.pou` o como un único `index.html`.
Sitio: https://pougame-oficial.netlify.app/

## Índice

1. [Inicio rápido](#inicio-rápido)
2. [El editor](#el-editor)
3. [Ciclo del juego](#ciclo-del-juego)
4. [Coordenadas y colores](#coordenadas-y-colores)
5. [API 2D](#api-2d)
6. [API 3D](#api-3d-d3)
7. [Puntero, sonido y guardado](#puntero-sonido-y-guardado)
8. [Módulos](#módulos)
9. [Exportar y publicar](#exportar-y-publicar)
10. [Referencia técnica](#referencia-técnica)
11. [Limitaciones conocidas](#limitaciones-conocidas)

---

## Inicio rápido

Escribe esto en `main.lua` y ejecuta el proyecto. Muévete con `A` y `D`.

```lua
local x = 0

function onUpdate(dt)
  if pougame.keyboard.isDown("a") then x = x - dt end
  if pougame.keyboard.isDown("d") then x = x + dt end
end

function onDraw()
  pougame.draw.rectangle(x, -0.5, 0.2, 0.2, true, "80AAFF", "jugador")
  pougame.draw.circle(0.5, -0.5, 0.1, true, "FFCC00", "moneda")

  if pougame.tag.tagIsTouching("jugador", "moneda") then
    pougame.draw.text("¡Tocado!", 0, 0.5, "FFFFFF")
  end
end
```

---

## El editor

| Acción | Qué hace |
|---|---|
| Nuevo Lua | Crea un script. Admite carpetas, como `enemigos/jefe.lua` |
| Importar assets | Añade archivos a `assets/` |
| Importar texto | Añade archivos editables (`lua`, `json`, `txt`, `js`, `glsl`, etc.) |
| Guardar | Descarga el archivo abierto |
| Exportar | Descarga el proyecto completo como `.pou` |
| Abrir | Carga un `.pou` |
| Clic derecho o mantener pulsado | Renombra un archivo o asset. Con el nombre vacío, lo borra |

- `main.lua` es obligatorio. No se puede borrar ni renombrar.
- Las imágenes se ven en vista previa, sin edición.
- El proyecto se **autoguarda cada 2 segundos** en IndexedDB.
- Con `?abrir` en la URL no se restaura el autoguardado.

---

## Ciclo del juego

| Función | Cuándo se llama |
|---|---|
| `onLoad()` | Una vez, al iniciar |
| `onUpdate(dt)` | En cada fotograma. `dt` va en segundos (máximo 0.1) |
| `onDraw()` | En cada fotograma, después de `onUpdate` |

Las tres son opcionales. La pantalla se limpia sola antes de cada fotograma.

---

## Coordenadas y colores

```
(-1, 1) ───────── (1, 1)
   │                 │
   │      (0, 0)     │
   │                 │
(-1,-1) ───────── (1,-1)
```

- El centro es `(0, 0)` y el eje Y apunta hacia arriba.
- Un ancho o alto de `2` ocupa todo el escenario.
- Los colores son hexadecimales: `"FF0000"` o `"#FF0000"`.
- Para rellenar, usa `true`, `"fill"` o `"filled"` en `fill`. Cualquier otro valor dibuja solo el borde.

---

## API 2D

`tag` es siempre opcional.

### Dibujo

| Función | Notas |
|---|---|
| `pougame.draw.line(x1, y1, x2, y2, color, tag)` | Grosor de 3 px |
| `pougame.draw.rectangle(x, y, ancho, alto, fill, color, tag)` | `x, y` es el centro |
| `pougame.draw.circle(x, y, radio, fill, color, tag)` | El radio es relativo al lado menor |
| `pougame.draw.text(texto, x, y, color, tag)` | Arial 24 px, centrado |
| `pougame.draw.image(x, y, alto, ancho, imagen, tag)` | **Primero alto, después ancho** |
| `pougame.draw.triangle` | No existe. Usa `input.triangle` |
| `input.triangle(x1, y1, x2, y2, x3, y3, color)` | Triángulo 2D relleno, sin tag |
| `pougame.draw.clear()` | Limpia la pantalla |

```lua
pougame.draw.image(0, 0, 0.4, 0.4, "pou.png", "pou")
```

El nombre de la imagen puede llevar o no `assets/`, y no distingue mayúsculas.

### Teclado

```lua
pougame.keyboard.isDown("w")        -- true / false
pougame.keyboard.isDown("arrowup")
pougame.keyboard.isDown(" ")        -- espacio
pougame.keyboard.isDown()           -- última tecla pulsada (ver limitaciones)
```

### Colisiones

```lua
if pougame.tag.tagIsTouching("jugador", "enemigo") then
  -- choque
end
```

- Comparan cajas rectangulares, también para círculos y líneas.
- Usan los objetos dibujados en el **fotograma anterior**.

### Sistema

| Función | Descripción |
|---|---|
| `pougame.sys.setRes(ancho, alto)` | Cambia la resolución (enteros, máximo 8192) |
| `pougame.sys.getStageWidth()` | Ancho en píxeles |
| `pougame.sys.getStageHeight()` | Alto en píxeles |
| `pougame.sys.sleep(ms)` | Congela el bucle desde el siguiente fotograma. No detiene el código actual |
| `print(...)` | Escribe en la consola |
| `pougame.log(mensaje)` | Igual, con un solo argumento en el editor |

---

## API 3D (`d3`)

Los objetos se acumulan y se dibujan al llamar a `d3.render()`. **Llámalo en cada fotograma.** Lo que dibujes después queda encima, ideal para el HUD.

| Función | Descripción |
|---|---|
| `d3.sky(color)` | Pinta el fondo. Va primero |
| `d3.camera(x, y, z, yaw, pitch)` | Ángulos en radianes. Inicial: `(0, 1.7, 0)` |
| `d3.floor(n, color1, color2)` | Suelo a cuadros en `y = 0`. Sigue a la cámara. `n` máximo 20 |
| `d3.box(x, y, z, ancho, alto, fondo, color)` | `x, y, z` es el centro |
| `d3.pyramid(x, y, z, lado, altura, color)` | `x, y, z` es el centro de la base |
| `d3.triangle(ax, ay, az, bx, by, bz, cx, cy, cz, color)` | Triángulo libre |
| `d3.render()` | Dibuja la escena |

Con `yaw = 0` la cámara mira hacia `+Z`. Un `yaw` positivo gira a la derecha y un `pitch` positivo mira arriba.

```lua
local x, z, yaw = 0, 0, 0
local k = pougame.keyboard.isDown

function onUpdate(dt)
  if k("arrowleft") then yaw = yaw - 2 * dt end
  if k("arrowright") then yaw = yaw + 2 * dt end

  local f, l = 0, 0
  if k("w") then f = f + 1 end
  if k("s") then f = f - 1 end
  if k("d") then l = l + 1 end
  if k("a") then l = l - 1 end

  x = x + (math.sin(yaw) * f + math.cos(yaw) * l) * 4 * dt
  z = z + (math.cos(yaw) * f - math.sin(yaw) * l) * 4 * dt
end

function onDraw()
  d3.sky("6FA8FF")
  d3.camera(x, 1.7, z, yaw, 0)
  d3.floor(10, "3A7D44", "2F6B39")
  d3.box(0, 1, 8, 2, 2, 2, "CC5544")
  d3.pyramid(4, 0, 10, 3, 3, "E0C060")
  d3.render()
end
```

### Controles táctiles

En pantallas táctiles aparecen solos mientras el juego se ejecuta:

| Control | Tecla equivalente |
|---|---|
| Joystick | `w` `a` `s` `d` |
| `◀` `▶` | `arrowleft` `arrowright` |
| `⤒` | Espacio |

---

## Puntero, sonido y guardado

```lua
local px, py, pulsado = input.pointer()  -- ratón o dedo, en -1..1

sound.beep(440, 150)                     -- frecuencia (Hz), duración (ms)

storage.save("record", 100)              -- se guarda como texto
local record = tonumber(storage.load("record")) or 0
```

El navegador puede silenciar el sonido hasta que el jugador toque o pulse algo.

---

## Módulos

`enemigos/jefe.lua`:

```lua
local jefe = {}
function jefe.draw()
  pougame.draw.circle(0, 0, 0.2, true, "FF0000")
end
return jefe
```

`main.lua`:

```lua
local jefe = require("enemigos.jefe")  -- también require("jefe")

function onDraw()
  jefe.draw()
end
```

Evita dos archivos con el mismo nombre en carpetas distintas, porque el nombre corto choca.

---

## Exportar y publicar

### Archivo `.pou`

Es un ZIP con esta estructura:

```
MiJuego.pou
├── main.lua
├── otros.lua
├── assets/
└── project.json
```

```json
{
  "format": "PouGame Project",
  "formatVersion": 1,
  "name": "MiJuego",
  "engine": "PouGame Studio",
  "engineVersion": "1.0",
  "entryPoint": "main.lua",
  "scripts": ["main.lua"],
  "files": ["main.lua"],
  "assets": []
}
```

### `index.html`

Incluye scripts y assets en un solo archivo. **Necesita internet**, porque carga Fengari desde unpkg.

### Publicación online

| Paso | Detalle |
|---|---|
| Petición | `POST /api/games` con `{ name, html }` |
| Respuesta esperada | `{ id, token }` |
| Enlace | `/play.html?id=<id>` |
| Registro local | `localStorage["pougameMyGames"]` |

El `token` permite administrar el juego. No lo compartas.

---

## Referencia técnica

### Dependencias

- Fengari (`window.fengari`)
- JSZip (`window.JSZip`)
- Backend `/api/games` y página `play.html`, solo para publicar

### IDs necesarios en el HTML

`game`, `code`, `console`, `code-area`, `preview-area`, `preview-image`, `preview-info`, `projectNameInput`, `projectNameDisplay`, `fileList`, `assetList`, `saveButton`, `fileStatus`, `gameStatus`, `assetInput`, `textInput`, `projectInput`

### Funciones principales

| Función | Responsabilidad |
|---|---|
| `runGame()` / `stopGame()` | Arrancar y detener |
| `gameLoop(timestamp)` | Bucle por fotograma |
| `createLuaPrefix()` | Define la API `pougame` |
| `createModules()` | Registra los `.lua` en `package.preload` |
| `PougameExtra()` | 3D, puntero, sonido, guardado y táctil |
| `exportPou()` / `openPou()` | Guardar y abrir proyectos |
| `publishHTML(shareOnline)` | Exportar o publicar |

> El reproductor exportado tiene **su propia copia** del motor dentro de `publishHTML`. Si cambias el motor, actualiza los dos. `PougameExtra` se inyecta automáticamente.

---

## Limitaciones conocidas

1. **`isDown()` sin argumentos** no devuelve `nil` cuando no hay teclas, sino `js.null`, que Lua considera verdadero. Se arregla cambiando `return null;` por `return undefined;` en `checkKey` (aparece dos veces).
2. **Los SVG** pueden dejar de verse al reabrir un `.pou` o en el HTML exportado, porque se pierde su tipo MIME.
3. **Los números de línea** de los errores no coinciden con tu `main.lua`, porque antes se añaden la API y los módulos.
4. **El 3D** ordena las caras por distancia, así que objetos que se cruzan pueden verse mal. Tampoco genera colisiones por tag.
5. **Importar texto** reemplaza sin avisar un archivo con el mismo nombre.
