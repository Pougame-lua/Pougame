# PouGame Studio

Crea juegos en **Lua** desde el navegador, en 2D y 3D. Editor, exportación a HTML y publicación online.

Sitio: https://pougame-oficial.netlify.app/

## Características

- Editor con varios archivos `.lua`, assets e importación de texto
- Proyectos `.pou` (un ZIP con `main.lua`, `assets/` y `project.json`)
- Exportación a un solo `index.html` y publicación con enlace
- "Ver por dentro" para remixar juegos, con crédito al original
- 3D, joystick táctil, puntero, sonido y guardado
- Autoguardado; clic derecho (o dejar pulsado) para renombrar o borrar

## Primer juego

```lua
local x = 0

function onUpdate(dt)
  if pougame.keyboard.isDown("d") then x = x + dt end
  if pougame.keyboard.isDown("a") then x = x - dt end
end

function onDraw()
  pougame.draw.circle(x, 0, 0.1, "fill", "FFD23F")
end
```

## Ciclo del juego

| Función | Cuándo se llama |
|---|---|
| `onLoad()` | Una vez, al empezar |
| `onUpdate(dt)` | En cada fotograma; `dt` en segundos |
| `onDraw()` | Después de `onUpdate`; la pantalla ya está limpia |

## Coordenadas 2D

`x` e `y` van de -1 a 1. El centro es (0, 0) y la Y crece hacia arriba. Los colores son hexadecimales (`"FF8800"`).

## API 2D

| Función | Descripción |
|---|---|
| `pougame.draw.line(x1,y1,x2,y2,color,tag)` | Línea |
| `pougame.draw.rectangle(x,y,ancho,alto,fill,color,tag)` | Rectángulo centrado en (x, y) |
| `pougame.draw.circle(x,y,radio,fill,color,tag)` | Círculo |
| `pougame.draw.text(texto,x,y,color,tag)` | Texto centrado |
| `pougame.draw.image(x,y,alto,ancho,imagen,tag)` | Imagen de `assets/` |
| `pougame.draw.clear()` | Limpia la pantalla |
| `input.triangle(x1,y1,x2,y2,x3,y3,color)` | Triángulo relleno |
| `pougame.keyboard.isDown(tecla)` | `true` si la tecla está pulsada; sin tecla, devuelve la última |
| `pougame.tag.tagIsTouching(a,b)` | Colisión por cajas entre etiquetas (usa el fotograma anterior) |
| `pougame.sys.setRes(ancho,alto)` | Cambia la resolución |
| `pougame.sys.getStageWidth()` / `getStageHeight()` | Tamaño del escenario |
| `pougame.sys.sleep(ms)` | Pausa el juego |
| `pougame.log(mensaje)` / `print(...)` | Escribe en la consola |

`fill` acepta `true`, `"fill"` o `"filled"`. `tag` es opcional.

## API 3D

`y` es la altura. Los ángulos van en radianes; con `yaw = 0` se mira hacia +Z.

| Función | Descripción |
|---|---|
| `d3.sky(color)` | Pinta el cielo (llamar primero) |
| `d3.camera(x,y,z,yaw,pitch)` | Coloca la cámara |
| `d3.floor(n,color1,color2)` | Suelo a cuadros alrededor de la cámara (n máximo 20) |
| `d3.box(x,y,z,ancho,alto,fondo,color)` | Caja centrada |
| `d3.pyramid(x,y,z,base,altura,color)` | Pirámide apoyada en `y` |
| `d3.triangle(ax,ay,az,bx,by,bz,cx,cy,cz,color)` | Triángulo |
| `d3.render()` | Dibuja todo lo 3D; llamar antes del texto o la interfaz |

```lua
function onDraw()
  d3.sky("6FB7FF")
  d3.camera(0, 1.7, 0, 0)
  d3.floor(10, "3C8D4A", "347A41")
  d3.box(0, 1, 6, 2, 2, 2, "C8643C")
  d3.render()
end
```

## Entrada, sonido y guardado

| Función | Descripción |
|---|---|
| `input.pointer()` | Devuelve `x, y, pulsado` (ratón o dedo) |
| `sound.beep(frecuencia,ms)` | Pitido |
| `storage.save(clave,valor)` | Guarda un texto |
| `storage.load(clave)` | Devuelve el texto o `nil` |

En móviles aparece un joystick (teclas WASD), dos botones de giro (flechas) y uno de salto (espacio).

## Publicar tu propia copia

1. Haz un fork del repositorio.
2. En Netlify, importa el fork. La configuración ya está en `netlify.toml`.
3. Los juegos publicados se guardan con Netlify Blobs.

## Limitaciones

- El 3D se dibuja por orden de profundidad: las figuras que se cruzan pueden verse mal.
- No hay texturas 3D ni reproducción de archivos de audio.
- Se necesita conexión para cargar Fengari.
- Si los juegos se aíslan con `sandbox`, `storage` no conserva datos.

## Tecnologías

Lua 5.3 con [Fengari](https://fengari.io/), Canvas 2D, [JSZip](https://stuk.github.io/jszip/) y Netlify Functions.
