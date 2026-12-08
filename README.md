# SAYRI web

Sitio corporativo en español con React 19, Vite 8, TypeScript y React Router. La página principal cuenta la construcción de una empresa mediante una escena continua de React Three Fiber y una timeline GSAP + ScrollTrigger. Tailwind 4 se utiliza en el layout de la experiencia sin Preflight; se conserva el CSS de marca existente.

## Desarrollo y validación

El árbol de dependencias usa pnpm y `pnpm-lock.yaml`. También se mantiene `package-lock.json` sincronizado para instalaciones con npm. No mezclar ambos gestores sobre el mismo node_modules.

```bash
pnpm install --frozen-lockfile
pnpm dev --host 0.0.0.0
pnpm build
pnpm preview --host 0.0.0.0
node tests/experience.test.mjs
node tests/leads.test.mjs
```

Vite imprime la URL y el puerto disponibles. Las pruebas TypeScript con eliminación nativa de tipos requieren Node 24. No existe un script de lint ni una configuración ESLint; el build comprueba TypeScript estricto. Para reglas de desarrollo, consultar [AGENTS.md](AGENTS.md).

## Experiencia interactiva

En `/`, ocho etapas: Dato → Microproceso → Proceso → Capacidad → Área → Empresa → Sayri → Inteligencia. Scroll nativo, reversible, navegación por etapas y teclado, modos de lectura/salto y geometrías procedurales. Un Canvas lazy, DPR limitado, instancing y renderizado bajo demanda. Móvil y tablet reciben menos nodos. Sin WebGL, con reduced motion o tras perder contexto, la historia está disponible en HTML sin pinning. Sayri AI mantiene el estado Próximamente.

La implementación modular está en `src/experience/`. Análisis, arquitectura, fases, limitaciones y evidencia visual en [docs/experience.md](docs/experience.md); capturas en `output/playwright/`.

## Configuración y rutas

Definir `VITE_CALENDAR_URL` en `.env` para activar el enlace de agenda. Si no existe, `ScheduleDemoButton` reutiliza WhatsApp. El contacto se centraliza en `src/config/contact.ts`.

Rutas existentes: `/`, `/soluciones` y `/soluciones/:slug`, con quince rubros definidos en `src/data/solutions.ts`. La solución pendiente Encomiendas tiene `noindex,follow` y queda fuera del sitemap generado en `dist/sitemap.xml`. La navegación conserva las anclas de las secciones existentes, incluidas plataforma, procesos, sectores, faq y contacto.

## Formulario de contacto

Disponible en `/#contacto` y desde Contacto en el menú. Registra leads con `POST https://api.atic.pe/api/crm/public/leads/` usando JSON y `credentials: 'omit'`, sin Authorization. El cliente Fetch está en `src/services/leads.ts`.

`node tests/leads.test.mjs` comprueba validaciones, payload sin campos internos o vacíos, HTTP 201/400/429/503, errores de red y reintento. Las pruebas simulan respuestas y no crean leads en producción. La comprobación en navegador también usa respuestas simuladas.

Si el navegador bloquea por CORS, habilitar en el backend el origen exacto de `window.location.origin`: `https://www.sayri.pe` para el dominio publicado, `https://sayri.pe` si se sirve allí y el origen/puerto local impreso por Vite, normalmente `http://localhost:5173` para desarrollo o `http://localhost:4173` para preview. Permitir POST y Content-Type y responder al preflight OPTIONS. No se requieren credenciales CORS. JavaScript no puede distinguir CORS de una conexión fallida; revisar Network. La autorización CORS real del backend no se ha validado con un POST en producción.

## Assets y alcance

Se reutilizan los logos oficiales disponibles. No se descargaron modelos, imágenes ni fuentes adicionales para la experiencia. La fuente existente Roboto continúa cargándose desde Google Fonts. No hay modelos GLB/GLTF ni texturas pesadas. La analítica GA/GTM/Meta no está instalada.

La navegación usa React Router, pero el build prerenderiza HTML propio para cada ruta: contenido, título, descripción, canonical y datos estructurados están disponibles sin ejecutar JavaScript. Publicar requiere subir todo `dist/` y servir el `index.html` de cada carpeta, conservando HTTP 404 para rutas inexistentes. No devolver la portada con HTTP 200 para cualquier URL. En nginx, consultar `deploy/nginx.conf.example`.


## Identidad y resultados de Google

SAYRI es un ecosistema tecnológico que administra microprocesos y conecta personas, información y herramientas. Esta definición se usa en el contenido visible, títulos, descripciones, metadatos sociales y datos estructurados. `src/data/seo.json` centraliza los títulos y descripciones; `src/config/seo.ts` los comparte entre prerender y navegación. El build genera el sitemap de las 18 rutas indexables; Encomiendas permanece pendiente y noindex.

Los enlaces adicionales bajo un resultado se llaman sitelinks. Google los selecciona automáticamente: no existe una etiqueta ni un schema que garantice el formato de otro sitio. Se conservan títulos y descripciones específicos por rubro, enlaces HTML desde portada/catálogo/footer y breadcrumbs. No se ocultan las páginas legales para intentar forzar otra selección. Referencia: [sitelinks de Google](https://developers.google.com/search/docs/appearance/sitelinks).

Después de publicar:

1. Verificar la propiedad de dominio `sayri.pe` en [Search Console](https://search.google.com/search-console).
2. En Sitemaps, enviar `https://www.sayri.pe/sitemap.xml`.
3. Inspeccionar la portada, `/soluciones` y las páginas de rubro prioritarias. Revisar la última fecha de rastreo, si se permite indexar y la canonical elegida por Google. Usar la prueba de URL publicada para comprobar el contenido actualizado y solicitar indexación.
4. Revisar el informe de indexación para distinguir páginas descubiertas, rastreadas sin indexar, excluidas o duplicadas; investigar el motivo de cada una antes de cambiar directivas.
5. Mantener la identidad y los enlaces a la web oficial consistentes también en otras webs propias, como `sayri.atic.pe`, que aparece en la captura del usuario. Este repositorio no modifica ese sitio.

[Solicitar un nuevo rastreo](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl) no garantiza indexación ni sitelinks, y la actualización puede tardar días o semanas. Sin acceso a Search Console no se puede concluir por una búsqueda qué páginas están indexadas ni por qué se eligió un resultado.

Comprobación HTTP pública del 7 de diciembre de 2026: portada con 200 y HTML prerenderizado; Comercial redirige 302 a la variante con barra y responde 200 con título/canonical propios; robots permite rastreo y anuncia un sitemap con 18 URL. En esas respuestas aún figura la identidad anterior como ERP. No se verificaron todas las URL públicas, Googlebot ni la configuración privada de CloudFront/Search Console. La redirección temporal y la canonical sin barra son una inconsistencia que conviene unificar en hosting; no se ha demostrado que causen la selección de resultados. Esta revisión no modifica producción.

Validación local: `pnpm build` y `node tests/seo.test.mjs`.
