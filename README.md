# PouGame Studio 1.0

Editor web para crear juegos en **Lua** (Fengari) en 2D y 3D, exportarlos como `.pou` o `index.html` y publicarlos en línea.

**Sitio web:** https://pougame-oficial.netlify.app/

## Índice

1. [Inicio rápido](#inicio-rápido)
2. [Ciclo del juego](#ciclo-del-juego)
3. [Coordenadas y colores](#coordenadas-y-colores)
4. [Dibujo 2D](#dibujo-2d)
5. [Teclado, ratón y controles táctiles](#teclado-ratón-y-controles-táctiles)
6. [Colisiones](#colisiones)
7. [Sistema](#sistema)
8. [3D](#3d)
9. [Sonido y guardado](#sonido-y-guardado)
10. [Módulos](#módulos)
11. [Editor, exportación y publicación](#editor-exportación-y-publicación)
12. [Limitaciones](#limitaciones)

## Inicio rápido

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

## Ciclo del juego

| Función | Cuándo se llama |
|---|---|
| `onLoad()` | Una vez, al empezar |
| `onUpdate(dt)` | En cada fotograma. `dt` en segundos (máximo 0.1) |
| `onDraw()` | Después de `onUpdate`. La pantalla ya está limpia |

## Coordenadas y colores

- `x` e `y` van de `-1` a `1`. El centro es `(0, 0)` y la Y crece hacia arriba.
- Un ancho o alto de `2` ocupa todo el escenario.
- Colores hexadecimales: `"FF8800"` o `"#FF8800"`.
- `fill` rellena con `true`, `"fill"` o `"filled"`. Otro valor dibuja solo el borde.

## Dibujo 2D

`tag` es opcional.

| Función | Notas |
|---|---|
| `pougame.draw.line(x1, y1, x2, y2, color, tag)` | Grosor de 3 px |
| `pougame.draw.rectangle(x, y, ancho, alto, fill, color, tag)` | `x, y` es el centro |
| `pougame.draw.circle(x, y, radio, fill, color, tag)` | Radio relativo al lado menor |
| `pougame.draw.text(texto, x, y, color, tag)` | Arial 24 px, centrado |
| `pougame.draw.image(x, y, alto, ancho, imagen, tag)` | Primero alto, después ancho |
| `pougame.draw.clear()` | Limpia la pantalla |
| `input.triangle(x1, y1, x2, y2, x3, y3, color)` | Triángulo relleno, sin tag |

## Teclado, ratón y controles táctiles

`input` y `pougame.input` son lo mismo.

### Teclado

```lua
pougame.keyboard.isDown("w")
pougame.keyboard.isDown("arrowup")
pougame.keyboard.isDown(" ")   -- espacio
```

| Función | Devuelve |
|---|---|
| `pougame.keyboard.current()` | La tecla presionada ahora, o `nil`. Si hay varias, la más reciente |
| `pougame.keyboard.last()` | La última tecla presionada aunque ya se haya soltado, o `nil` |

Las teclas van en minúsculas (`"a"`, `"arrowup"`, `" "` para espacio). El joystick y los botones también cuentan.

```lua
function onDraw()
  local actual = pougame.keyboard.current() or "ninguna"
  local ultima = pougame.keyboard.last() or "ninguna"
  pougame.draw.text("Actual: " .. actual, 0, 0.2, "FFFFFF")
  pougame.draw.text("Última: " .. ultima, 0, -0.2, "FFFFFF")
end
```

### Ratón o dedo

| Nombre | Devuelve |
|---|---|
| `pougame.input.mousex` | Coordenada X (sin paréntesis) |
| `pougame.input.mousey` | Coordenada Y (sin paréntesis) |
| `pougame.input.mousedown` | `true` mientras se hace clic o se toca |
| `pougame.input.pointer()` | `x, y, pulsado` |
| `pougame.input.mouseIn(...)` | `true` si el puntero está dentro de una zona invisible |

`mouseIn` acepta dos esquinas opuestas o cuatro esquinas en orden:

```lua
local input = pougame.input

-- dos esquinas: x1, y1, x2, y2
local encima = input.mouseIn(-0.3, -0.2, 0.3, 0.2)

-- cuatro esquinas: recorre el borde en orden
local rombo = input.mouseIn(0, 0.4, 0.4, 0, 0, -0.4, -0.4, 0)

if encima and input.mousedown then
  print("Zona presionada")
end
```

`mousedown` sigue en `true` mientras se mantiene presionado. Para detectar un solo clic:

```lua
local antes = false

function onUpdate(dt)
  local ahora = pougame.input.mousedown
  if ahora and not antes then print("Clic") end
  antes = ahora
end
```

### Controles táctiles

Aparecen en pantallas táctiles mientras el juego se ejecuta.

| Control | Tecla | Nombre |
|---|---|---|
| Joystick | `w` `a` `s` `d` | |
| `◀` | `arrowleft` | `"left"` |
| `▶` | `arrowright` | `"right"` |
| `⤒` | Espacio | `"jump"` |

| Función | Devuelve o hace |
|---|---|
| `pougame.input.joystick()` | `x, y` de `-1` a `1` (Y positiva hacia arriba) |
| `pougame.input.joystick("left")` | `true` si apunta ahí: `left`, `right`, `up`, `down` |
| `pougame.input.button("jump")` | `true` si ese botón está presionado |
| `pougame.input.button()` | `true` si hay algún botón presionado |
| `pougame.sys.setJoystick(false)` | Oculta el joystick |
| `pougame.sys.setButtons(false)` | Oculta los botones |
| `pougame.input.controls(false)` | Oculta todo |

Con `true` vuelven a mostrarse. Cada ejecución empieza con todo visible.

```lua
local x, y = 0, 0

function onLoad()
  pougame.sys.setButtons(false)
end

function onUpdate(dt)
  local jx, jy = pougame.input.joystick()
  x, y = x + jx * dt, y + jy * dt
end

function onDraw()
  pougame.draw.circle(x, y, 0.1, true, "80AAFF")
end
```

## Colisiones

`pougame.tag.tagIsTouching(a, b)` compara las cajas rectangulares de los objetos dibujados en el **fotograma anterior**.

## Sistema

| Función | Descripción |
|---|---|
| `pougame.sys.setRes(ancho, alto)` | Cambia la resolución (enteros, máximo 8192) |
| `pougame.sys.getStageWidth()` | Ancho en píxeles |
| `pougame.sys.getStageHeight()` | Alto en píxeles |
| `pougame.sys.sleep(ms)` | Congela el bucle desde el siguiente fotograma |
| `print(...)` | Escribe en la consola |
| `pougame.log(mensaje)` | Escribe en la consola |

## 3D

`y` es la altura. Los ángulos van en radianes. Con `yaw = 0` se mira hacia `+Z`.

| Función | Descripción |
|---|---|
| `d3.sky(color)` | Pinta el fondo. Va primero |
| `d3.camera(x, y, z, yaw, pitch)` | Coloca la cámara |
| `d3.floor(n, color1, color2)` | Suelo a cuadros (`n` máximo 20) |
| `d3.box(x, y, z, ancho, alto, fondo, color)` | `x, y, z` es el centro |
| `d3.pyramid(x, y, z, lado, altura, color)` | `x, y, z` es el centro de la base |
| `d3.triangle(ax, ay, az, bx, by, bz, cx, cy, cz, color)` | Triángulo libre |
| `d3.render()` | Dibuja la escena |

Lo que dibujes después de `d3.render()` queda encima, ideal para la interfaz.

```lua
function onDraw()
  d3.sky("6FA8FF")
  d3.camera(0, 1.7, 0, 0, 0)
  d3.floor(10, "3A7D44", "2F6B39")
  d3.box(0, 1, 8, 2, 2, 2, "CC5544")
  d3.render()
end
```

## Sonido y guardado

```lua
sound.beep(440, 150)        -- frecuencia (Hz), duración (ms)

storage.save("record", 100) -- se guarda como texto
local record = tonumber(storage.load("record")) or 0
```

El navegador puede silenciar el sonido hasta que el jugador toque o pulse algo.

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
local jefe = require("enemigos.jefe") -- también require("jefe")

function onDraw()
  jefe.draw()
end
```

No repitas nombres de archivo en carpetas distintas.

## Editor, exportación y publicación

- `main.lua` es obligatorio.
- El proyecto se autoguarda cada 2 segundos.
- Clic derecho o mantener pulsado sobre un archivo permite renombrarlo. Con el nombre vacío, se borra.
- El `.pou` es un ZIP con los scripts, `assets/` y `project.json`.
- El `index.html` exportado necesita internet para cargar Fengari.
- Publicar envía `{ name, html }` a `POST /api/games` y genera el enlace `/play.html?id=<id>`. No compartas el `token`.
- Los juegos ya publicados no se actualizan solos: vuelve a publicarlos.

## Limitaciones

- `pougame.keyboard.isDown()` sin argumentos no devuelve `nil` cuando no hay teclas; usa `pougame.keyboard.current()`.
- El 3D ordena las caras por distancia: los objetos que se cruzan pueden verse mal y no tienen colisiones por tag.
- Los números de línea de los errores no coinciden con tu `main.lua`.
- Los SVG pueden dejar de verse al reabrir un `.pou` o al exportar.
- Importar texto reemplaza sin avisar un archivo con el mismo nombre.
