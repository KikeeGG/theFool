# the fool — cómo añadir audios nuevos

Lo que ya está hecho no hay que repetirlo: el marcador está instalado en Chrome y `the-fool.bat` está en la carpeta `pc`.

## Cada vez que quieras audios nuevos

1. **Guarda los sonidos en TikTok** desde el móvil, como siempre (en el sonido, "Añadir a favoritos").
2. **En el ordenador, abre tiktok.com en Chrome** con tu sesión iniciada. Vale cualquier página.
3. **Pulsa el marcador "the fool · sincronizar".** Abajo a la derecha te dirá cuántos sonidos nuevos hay, y se descarga `the-fool-lista-fecha.json` en Descargas. Solo trae los que no habías exportado antes.
4. **Enseguida, doble clic en `the-fool.bat`.** Descarga los audios y las portadas y crea `the-fool-fecha.zip` en Descargas; al terminar te abre la carpeta con el zip marcado. Que sea en los minutos siguientes, porque los enlaces de TikTok caducan.
5. **Pasa el zip al iPhone**, por AirDrop o guardándolo en iCloud Drive.
6. **En la app:** menú (tres rayas) → **Importar audios** → elige el zip. Los audios que ya tenías se saltan solos.

## Si algo falla

- **El marcador dice "No hay sonidos nuevos" y no es verdad:** cuando te pregunte si quieres exportarlos todos otra vez, pulsa Aceptar. La app no duplica los que ya tiene.
- **Muchos audios dan "no se pudo descargar":** los enlaces han caducado. Repite desde el paso 3 (si te dice que no hay nuevos, acepta exportarlos todos otra vez) y lanza el `.bat` enseguida. Lo ya descargado no se repite.
- **Cancelaste el `.bat` a medias:** vuelve a lanzarlo y seguirá donde lo dejó.
- **Solo quieres una parte:** `the-fool-200.bat` procesa los 200 primeros de la lista.
- **TikTok te pide captcha o iniciar sesión:** hazlo, recarga la página y vuelve a pulsar el marcador.
- **Te falta el marcador o los `.bat`** (por ejemplo, en otro ordenador): está todo en este repositorio. El marcador se instala desde `boton.html`, y los `.bat` están en la carpeta `pc` (en GitHub: Code → Download ZIP).

## Limpieza (cuando quieras)

Puedes borrar sin miedo los `the-fool-lista-*.json`, los `the-fool-*.zip` ya importados y la carpeta `the-fool-en-curso` de Descargas. Los audios viven dentro de la app del iPhone, no en el ordenador.
