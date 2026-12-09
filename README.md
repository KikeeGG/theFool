# the fool

Reproductor personal para escuchar en el iPhone, sin conexión y con la pantalla bloqueada, los sonidos que tienes guardados en TikTok, tal cual suenan allí (mismo corte, misma duración, misma edición).

Es una app web instalable (PWA): no necesita App Store, Mac ni cuenta de desarrollador.

## Cómo funciona

1. **En el ordenador**, en tiktok.com con tu sesión iniciada, pulsas el marcador **the fool · sincronizar**. Lee tus sonidos guardados (los mismos que ves en la app de TikTok) y descarga `the-fool-lista-FECHA.json` solo con los nuevos.
2. **Justo después**, doble clic en `pc/the-fool.bat` (Windows). Descarga cada audio original y su portada, y crea `the-fool-FECHA.zip` en Descargas. Hay que hacerlo enseguida: los enlaces de audio de TikTok caducan.
3. **En el iPhone**, abres la app → menú (tres rayas) → **Importar audios** → eliges ese zip.
4. Los audios quedan guardados dentro de la app y se escuchan sin conexión, con controles en la pantalla bloqueada y en los auriculares.

> Por qué hay un paso en Windows: la web de TikTok no deja que una página descargue la mayoría de esos audios (bloqueo CORS del servidor de audio). Un programa normal del ordenador sí puede.

## Contenido del repositorio

| Archivo | Qué es |
|---|---|
| `index.html` | La app completa (reproductor, lista, menú, importación). |
| `logo.jpg`, `fondo.jpg` | Logo y fondo de la app. |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Lo necesario para instalarla en la pantalla de inicio. |
| `sw.js` | Guarda la app en caché para que abra sin conexión. |
| `boton.html` | Página para instalar el marcador **the fool · sincronizar** en Chrome. |
| `herramientas/sync.js` | Código legible del marcador. |
| `pc/the-fool.bat`, `pc/descargar.ps1` | Descargador para Windows: de la lista al zip. Si se cancela, retoma donde lo dejó. |
| `pc/the-fool-200.bat` | Igual, pero solo con los 200 primeros sonidos de la lista. |
| `herramientas/generar_boton.py` | Regenera `boton.html` después de cambiar `sync.js`. |

## Publicarla gratis con GitHub Pages

Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/ (root)`. Queda en `https://kikeegg.github.io/theFool/`.

En el iPhone: abre esa dirección en **Safari** → Compartir → **Añadir a pantalla de inicio**. El marcador se instala desde `https://kikeegg.github.io/theFool/boton.html` en el ordenador.

## Cambiar la app

- Tras modificar archivos de la app, sube el número de versión en la primera línea de `sw.js` (`fool-v2` → `fool-v3`) para que el iPhone descargue la versión nueva.
- Los audios importados viven en el almacenamiento del navegador del iPhone, no en este repositorio. Actualizar la app no los borra.

## Uso personal

Los audios de TikTok tienen derechos de autor y TikTok solo los licencia para su propia plataforma. Esto es para uso propio: no subas audios a este repositorio ni distribuyas la app con contenido.
