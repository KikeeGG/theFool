# the fool

[![Ver demo](https://img.shields.io/badge/Ver_demo-Pulsa_aqu%C3%AD-ffffff?style=for-the-badge&labelColor=000000)](https://kikeegg.github.io/theFool/)

**the fool** es un reproductor de música personal para iPhone. Guarda los audios que tienes en favoritos de TikTok y te deja escucharlos sin conexión.

**Cómo funciona:** guardas sonidos en TikTok → el ordenador los descarga en un zip → importas el zip en la app.

## Añadir audios nuevos

Necesitas un ordenador con Windows y Chrome. Si es la primera vez que lo usas en ese ordenador, haz antes la [preparación](#preparar-un-ordenador-nuevo).

1. **Guarda los sonidos.** En TikTok, desde el móvil, entra en cada sonido y pulsa **Añadir a favoritos**.
2. **Abre TikTok en el ordenador.** Entra en [tiktok.com](https://www.tiktok.com) con Chrome y tu sesión iniciada. Vale cualquier página.
3. **Pulsa el marcador `the fool · sincronizar`.** Se descarga una lista con los sonidos que aún no habías exportado.
4. **Haz doble clic en `the-fool.bat`** (carpeta `pc`). Descarga los audios y las portadas, crea un zip en Descargas y te abre la carpeta.
5. **Pasa el zip al iPhone** guardándolo en iCloud Drive.
6. **Impórtalo en la app:** menú (tres rayas) → **Importar audios** → elige el zip.

> [!IMPORTANT]
> Haz el paso 4 justo después del 3. Los enlaces de TikTok caducan en pocos minutos.

Si importas un audio que ya tenías, no se duplica: se actualiza con la versión nueva.

## Si algo falla

| Qué pasa | Qué hacer |
|---|---|
| El marcador dice que ya habías exportado todos los sonidos | Si te falta alguno en la app, pulsa **Aceptar** para exportarlos todos otra vez. |
| Muchos audios dan "no se pudo descargar" | Los enlaces han caducado. Repite desde el paso 3 y abre el `.bat` enseguida. Lo ya descargado no se repite. |
| Has cerrado el `.bat` a medias | Vuelve a abrirlo. Sigue donde lo dejó. |
| Solo quieres descargar una parte | Usa `the-fool-200.bat`, que descarga los 200 primeros de la lista. |
| TikTok pide un captcha o iniciar sesión | Hazlo, recarga la página y vuelve a pulsar el marcador. |

## Preparar un ordenador nuevo

Solo hay que hacerlo una vez por ordenador.

1. En GitHub, pulsa **Code → Download ZIP** y descomprime el archivo.
2. Abre `boton.html` en Chrome y sigue las instrucciones para instalar el marcador.
3. Deja juntos todos los archivos de la carpeta `pc`. Ahí está `the-fool.bat`.

La primera vez, Windows puede mostrar el aviso "Windows protegió su PC". Pulsa **Más información → Ejecutar de todas formas**.

## Liberar espacio en el ordenador

Cuando hayas importado los audios, puedes borrar esto de Descargas:

- `the-fool-lista-*.json`
- `the-fool-*.zip`
- la carpeta `the-fool-en-curso`

Tu música no se pierde: los audios están guardados en la app del iPhone.
