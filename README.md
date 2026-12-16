# Emanuel Sanchez | Portfolio

Portfolio bilingüe de desarrollo web y seguridad en WordPress, construido con Astro, GSAP y escenas de Blender.

## Inicio rápido

Después de clonar el repositorio, usá Node.js 24.14 o superior y ejecutá:

```sh
npm ci
npm run dev
```

Abrí <http://127.0.0.1:4327/> o <http://127.0.0.1:4327/en/>. El contenido y los videos se incluyen en el repositorio. Para generar el sitio estático en `dist/`, ejecutá `npm run build`. Storyblok es opcional.

## Accesos locales de Windows

Las herramientas portátiles de `.tools/` y las utilidades de diseño de `.opencode/` son locales y no se descargan al clonar.

En `D:\Portfolio`, hacé doble clic en **Abrir Portfolio.cmd**. Abre el sitio si ya está funcionando o inicia Astro en <http://127.0.0.1:4327/>. Si se abrió una terminal con el servidor, dejala abierta mientras trabajás. El inglés está en `/en/`.

**Abrir Blender.cmd** abre la escena horizontal. Para editar otra escena, arrastrá `studio\vertical.blend` o `studio\detail.blend` sobre ese mismo acceso. Con la barra espaciadora se reproduce la animación; F12 renderiza el fotograma actual. La vista inicial es de trabajo, el acabado metálico se calcula con Cycles.

## Contenido

- `src/lib/projects.ts`: proyectos, enlaces, textos en español e inglés y correo. El orden del catálogo define los cinco destacados de la portada y la navegación entre fichas. La galería completa está en `/proyectos/` y `/en/proyectos/`.
- `src/lib/security.ts`: casos anonimizados. `src/pages/[...lang]/seguridad.astro`: investigación y formación. Los informes originales y la correspondencia no forman parte del sitio.
- `src/components`: portada, navegación, índice, seguridad, perfil y contacto. Las fichas de proyectos se generan desde `src/pages/[...lang]/proyectos/[slug].astro`.
- `src/styles`: sistema visual. `src/scripts/signature.ts`: GSAP vincula el desplazamiento con los 72 fotogramas. La versión estática funciona sin JavaScript, con ahorro de datos o movimiento reducido.
- `public/media` y `public/descargas`: imágenes, videos, CV, tres paquetes de plugins y resúmenes de los casos de seguridad en PDF, uno por idioma. El sitio funciona sin abrir Blender.
- `studio/`: fuentes de las escenas, scripts y renders. Los cambios manuales en Blender deben guardarse con otro nombre antes de regenerar las escenas desde Python.
- `.opencode/skills`: copias de Hallmark y Landing Page Design tomadas de `D:\Cabrales`. `.hallmark/shots`: capturas de revisión.

## Herramientas locales

Blender 4.5.9 LTS y Node 24.24.0 están en `.tools`. FFmpeg está en `node_modules/@ffmpeg-installer`. Los accesos cargan las rutas y cachés desde `studio/env.ps1` solo para su proceso. En una consola PowerShell dentro de la carpeta:

```powershell
. .\studio\env.ps1
npm.cmd run dev
```

Para validar y compilar:

```powershell
. .\studio\env.ps1
npm.cmd run check
npm.cmd run build
npm.cmd test
```

Para actualizar el CV, editá `es` y `en` en `studio/cv.mjs` y ejecutá `npm.cmd run cv` antes de compilar. Los dos botones de cada portada usan `public/descargas/Emanuel-Sanchez-CV-ES.pdf` o `Emanuel-Sanchez-CV-EN.pdf` según el idioma. La URL anterior `Emanuel-Sanchez-CV.pdf` conserva una copia en español. Para actualizar la exportación estática del portfolio WordPress, copiá los dos PDF con sufijo a `wp-content/uploads/2026/12/` y el de español también a `wp-content/uploads/2026/02/CV-Emanuel-Sanchez-Semi-Senior-Programmer.pdf`.

Cuando cambies los casos, ejecutá `npm.cmd run reports` antes de compilar. Usa Chrome para imprimir la sección de casos completa en ambos idiomas, incluidos los detalles desplegables. Revisá los dos PDF en `public/descargas` antes de compartirlos.

Las pruebas usan el Chrome ya instalado y un servidor de prueba en el puerto 4328. La salida estática va a `dist`. Para repetir la revisión visual con el servidor de desarrollo activo:

```powershell
node .opencode/skills/hallmark/scripts/sloplint.mjs src --genre atmospheric --render --url http://127.0.0.1:4327/
```

## Actualizar la animación

Para cambios a mano en los `.blend`, mantené el rango de 1 a 72 a 30 fps y la ruta de salida relativa. Renderizá las animaciones con Ctrl+F12 y la E fija con F12 (guardala como `studio/frames/detail.png`). Luego ejecutá `node studio/media.mjs --animation` y volvé a compilar.

Para **recrear las escenas desde el código** (esto reescribe los tres `.blend`):

```powershell
. .\studio\env.ps1
.\studio\render.ps1 -Sequence
.\studio\render.ps1 -Sequence -Portrait
& $blender -b --factory-startup --python-exit-code 1 -P studio/detail.py
node studio/media.mjs --animation
```

`node studio/media.mjs --work` vuelve a importar las capturas originales, el retrato editado y el material de Cabrales y DXP Fly. Las carpetas de origen se configuran con `PORTFOLIO_UPLOADS`, `CABRALES_MEDIA` y `DXP_MEDIA`. Las capturas del portfolio WordPress, DXP Fly y Argentina at Silicon Valley están en `studio/captures`.

El retrato final es `studio/emanuel-retrato.png`. Para volver a editar la foto original desde esta máquina usá `node studio/portrait.mjs "ruta a la foto original.jpeg"`. El recorte está ajustado a esa foto. Usa MODNet y ONNX Runtime en `.tools` para separar el fondo localmente. Solo la copia WebP optimizada va al sitio.

## Storyblok opcional

La web usa los datos locales por defecto. Para editar el catálogo desde un espacio propio, copiá `.env.example` a `.env`, indicá región y token público de Delivery y publicá una historia con slug `portfolio`. El campo `projects` es una lista de bloques. Cada bloque tiene los siguientes campos:

| Campo | Tipo |
| --- | --- |
| `slug` | Texto en minúsculas, números y guiones. Si coincide con un proyecto local, lo actualiza. |
| `name`, `stack`, `url` | Texto. URL completa con HTTPS. |
| `image` | Asset de imagen de Storyblok. |
| `summary`, `summary_en` | Texto de portada en español e inglés. |
| `body`, `body_en` | Texto largo, un párrafo por línea. |

Para agregar una ficha nueva completá todos los campos. Volvé a compilar tras publicar cambios. Si no hay conexión se usa el catálogo local. `SITE_URL` se configura con el dominio definitivo para activar indexación y enlaces canónicos; mientras tanto se indica `noindex`.
