# Portafolio de Fransisca Huenullán

Portafolio de diseño desarrollado con HTML, CSS y JavaScript. Incluye los proyectos CARD FRAME, Arcana y 31 Minutos.

## Estructura

- `index.html`: página principal.
- `card-frame.html`, `arcana.html` y `31-minutos.html`: páginas de los proyectos.
- Archivos `.css` y `.js`: estilos e interacciones.
- `assets_fonts/`, `assets_icons/` y `assets_images/`: fuentes, íconos, imágenes, audio y videos.

## Publicar con GitHub Pages

El sitio es estático y no necesita instalar dependencias ni ejecutar una compilación.

1. Abre **Settings → Pages** en el repositorio de GitHub.
2. En **Build and deployment**, selecciona **Deploy from a branch**.
3. Selecciona la rama **main**, la carpeta **/(root)** y guarda los cambios.
4. GitHub mostrará el enlace de la web cuando termine la publicación.

El archivo `.nojekyll` permite servir directamente los archivos estáticos. Los enlaces a las páginas y sus recursos usan rutas relativas, compatibles con la dirección de un proyecto en GitHub Pages.

Consulta la [guía oficial para configurar GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Actualizar el portafolio

Edita los archivos y sube los cambios a `main`. Una vez habilitado GitHub Pages, las actualizaciones se publicarán desde esa rama.

Las carpetas `.sites/` y `.openai/` pertenecen al alojamiento usado anteriormente y están excluidas del repositorio.
