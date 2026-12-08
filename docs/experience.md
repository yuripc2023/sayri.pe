# Experiencia SAYRI

## Análisis previo
React/react-dom 19.2.0, Vite 8.3.0, TypeScript 7.0.2, React Router 7.18.3, Three 0.186.0, R3F 9.7.0 y Drei 10.7.8. Inicialmente sin GSAP, Tailwind, ESLint ni framework de pruebas UI. Pruebas del servicio de leads con node:test. Vite solo tenía el plugin React.

SPA: App controla tema y rutas; HomePage contiene la landing y una esfera de sectores lazy. Hook useTheme observa data-theme; CSS global más brand.css con varias sobrescrituras de hero y dark mode. Roboto se carga desde Google Fonts, sin fuentes locales. Cuatro logos PNG de 12–16 KB; ningún SVG, GLB, GLTF ni textura 3D en public/src. README tenía datos antiguos sobre 3D y logos. El árbol instalado usa enlaces pnpm; package-lock.json estaba desactualizado respecto a las dependencias 3D.

Reutilizar Header/Footer, Seo, ScheduleDemoButton, ContactForm, useTheme, datos de soluciones y configuración de contacto. Mantener /, /soluciones, /soluciones/:slug y las anclas plataforma/procesos/sectores/sayri-ai/casos/faq/contacto. No cambiar el servicio público de leads ni las rutas de soluciones. La nueva escena reemplaza solo el hero inicial, evitando dos Canvas activos. SectorSphere se conserva para uso futuro.

## Arquitectura propuesta
`src/experience/SayriExperience.tsx`: shell HTML y modo de lectura; `content.ts`: ocho etapas semánticas; `animation/`: modelo mutable y hook de timeline; `scene/`: Canvas lazy, cámara, iluminación y estructuras instanciadas; `hooks/`: preferencias/capacidades; `ui/`: overlays, progreso y narrativa equivalente; `experience.css`: estilos aislados y utilities Tailwind sin Preflight.

GSAP controla una sola fase continua y las transiciones HTML. R3F lee esa fase y actualiza objetos/cámara sin renders React por frame. Ocho labels: data, microprocess, process, capability, area, company, sayri, intelligence. El pin dura en función de la altura visible y el número de etapas, con menor recorrido en móvil. El scroll se mantiene nativo. Reduced motion, modo lectura y WebGL no disponible evitan cargar la escena y la timeline.

## Riesgos y decisiones
- Bundle 3D previo: 1,026 KB sin gzip, warning de Vite. Importar únicamente helpers Drei usados, dividir motor WebGL y cargarlo solo cuando procede; no silenciar warnings mediante un umbral artificial.
- Pinning bajo header sticky, teclado, anclas y rutas: offset del header, enlaces a etapas y salto explícito; refresh y cleanup al cambiar viewport/ruta. No scroll-jacking.
- Móviles: DPR limitado, menos instancias, sin bloom, sombras o texturas; render demand y solo al variar la fase.
- WebGL puede fallar incluso tras detectar soporte: error boundary y pérdida de contexto cambian a HTML. Toda la historia está en HTML.
- SEO actual depende de render JS para contenido: mantener semántica y metadatos existentes. No afirmar SSR ni prerender que no existe.
- No añadir Tailwind Preflight, pues cambiaría formularios/tipografía existentes. Tailwind se aplica al layout de la experiencia.

## Assets
No falta ningún asset para esta implementación procedural: puntos, conexiones, estructuras modulares y núcleo. No se descargan modelos, imágenes ni fuentes adicionales. Blender/GLB no aporta suficiente valor aquí para añadir peso.

## Skills y documentación
Se revisó el catálogo oficial openai/skills. No incluye un skill específico para este stack 3D; Playwright se seleccionó por su utilidad para validación real en navegador y se instaló. Los skills de imagen/Sites/Figma no son necesarios para geometrías procedurales en este repositorio.

Referencias técnicas: [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [R3F performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance), [Tailwind con Vite](https://tailwindcss.com/docs/installation/using-vite).

## Fases y validación
Todas las fases se implementaron progresivamente, ejecutando build y pruebas disponibles antes de avanzar. No hay lint configurado.

| Fase | Resultado verificado |
| --- | --- |
| A · Esqueleto | Canvas único, cámara, iluminación, labels, pin, scrub, overlays y fallback. Capturas desktop/móvil. Corregido padding global que desplazaba la cabecera interna. |
| B · Dato a proceso | Instancias deterministas y conexiones, recorrido 0→1→2→1→0 en Chrome. Build y pruebas de geometría/cliente correctos. |
| C · Capacidad a empresa | Agrupación por áreas, módulos y alejamiento de cámara, recorrido 3→4→5→3. Un Canvas y sin overflow. |
| D · Sayri/inteligencia | Convergencia, núcleo procedural, red de datos y CTA con el flujo existente. Recorrido 6→7→5→7, comprobado también tras carga limpia. |
| E · Calidad y accesibilidad | 1440×900 high, 768×1024 medium, 390×844 low; etapas adelante/atrás, lectura, rutas, anclas, reduced motion, ausencia y pérdida de WebGL; formulario con API simulada. Ajustado layout tablet tras ver solapamiento en captura. |

La prueba de lectura desde la última etapa detectó que el scroll largo dejaba la historia fuera de vista. Se corrigió para volver al inicio, conservando el foco en el control. Se verificó lectura→animación y pérdida real de contexto mediante WEBGL_lose_context. Rutas de soluciones eliminan Canvas/pin al desmontar; volver a /#procesos y abrir Contacto posiciona la sección aproximadamente 94 px bajo el header de 78 px.

Prueba de formulario en Chrome: validación de identificador y correo, maxlength 5000, 201 limpia datos, 400 muestra errores junto a campos, 429/503 informan, fallo de red conserva datos y permite reintento. Se mantuvo una respuesta pendiente y se provocó un segundo submit: solo salió una solicitud. Se añadió una cookie ficticia de sesión al dominio API y se comprobó que no se enviaba ni Cookie ni Authorization. Seis POST interceptados por Playwright, cero leads reales creados. Los errores HTTP/red deliberados producen mensajes de Network del navegador; la aplicación no registra datos personales.

### Build y carga

GSAP 3.15.0 y Tailwind/plugin Vite 4.3.3 añadidos; se conservaron las versiones originales de React/Three/R3F/Drei. El lockfile npm se sincronizó sin cambiar node_modules pnpm.

Build final: JS principal ≈261 KB (83 KB gzip); escena/R3F ≈164 KB (52 KB gzip); Three core ≈377 KB (101 KB gzip) y renderer ≈365 KB (89 KB gzip), diferidos. GSAP ≈70 KB (27 KB gzip) y ScrollTrigger ≈43 KB (18 KB gzip), diferidos. CSS ≈35 KB (8 KB gzip). La separación facilita descarga/caché, pero no elimina el coste total de WebGL. No hay warnings de tamaño ni errores TypeScript.

En preview de producción y desarrollo se comprobó que reduced motion y Chrome con WebGL deshabilitado no descargan escena, Three, GSAP ni ScrollTrigger: ocho capítulos HTML, cero Canvas y cero pin. Pruebas automatizadas: tres de narrativa/geometría y tres del servicio de leads, todas correctas.

En el build de producción se recorrieron las ocho etapas 0→1→2→3→4→5→6→7→5→0. Se comprobó avance/retroceso con la rueda y activación de Empresa con Enter. Instrumentando temporalmente las funciones de dibujo WebGL desde Playwright, se observaron cero draw calls durante 600 ms en reposo y 42 durante la prueba de avance/retroceso; no es una medición de FPS ni un benchmark de GPU física. Tema claro/oscuro y un único h1 comprobados.

El resize conserva el progreso capturado antes de que GSAP retire temporalmente el pin al recalcular. Se probaron Proceso, Empresa e Inteligencia en secuencias 1440→768→390→1440 px: misma etapa, un Canvas, sin overflow y top 78/64 px según el header. Saltar historia dejó el CTA a 94 px del borde superior. En móvil se verificó que el botón flotante WhatsApp no tapa Ecosistema, incluso al final de la timeline; su posición vuelve a la habitual al salir de la historia. Se corrigió también el desfase inicial causado por el cambio de altura del header al entrar en móvil.

### Limitaciones

R3F 9.7.0 instancia THREE.Clock, deprecado por Three 0.186.0: Chrome muestra ese warning de dependencia. Se rastreó a node_modules/@react-three/fiber/dist/events-156d8d12.esm.js; no se oculta el warning ni se parchean dependencias. Las capturas en Chrome pueden generar avisos ReadPixels del driver. No son excepciones de la aplicación.

No se realizó una auditoría Lighthouse, prueba en hardware móvil físico ni validación de CORS del backend mediante POST real. La web sigue siendo SPA; HTML semántico tras render React, sin SSR/prerender. El canonical existente del sitio no se rediseñó como parte de esta experiencia.

Capturas y snapshots en output/playwright/: phase-b-*, phase-c-*, phase-d-sayri-clean.png, company-390.png, reading-mobile.png y production-*.png. Los archivos de configuración reduced.json y no-webgl.json permiten repetir esos modos con el skill oficial Playwright.

## Hero: hangar de sectores (27 de octubre de 2026)

Se añadió un hangar antes de la narrativa existente. Presenta 13 armaduras SVG originales, con tres familias de silueta, emblemas, colores y nombres propios. El selector es un grupo de botones nativos con `aria-pressed`; la descripción se anuncia con `aria-live`. Las flechas recorren el catálogo de forma circular y el enlace Explorar abre la ruta de la solución seleccionada. Las páginas de esos 13 sectores incluyen su identidad, áreas de gestión y el CTA existente de demo. Se preserva Encomiendas en el catálogo anterior y se agrega Planta de producción.

Las identidades se mantienen en `src/data/armors.ts`; cada slug debe existir también en `src/data/solutions.ts`. No se agregaron dependencias ni imágenes externas. La flotación usa transformaciones CSS, permite pausa manual y se desactiva con reduced motion. No requiere WebGL; la narrativa posterior conserva su fallback anterior. Las armaduras son ilustraciones vectoriales estilizadas, no modelos 3D ni renders fotorrealistas.

Verificación realizada:
- `pnpm build`, `node tests/leads.test.mjs`, `node tests/experience.test.mjs` y `node tests/hangar.test.mjs`: correctos (7 pruebas en total).
- Playwright: selección y navegación de los 13 rubros, vuelta al inicio y un h1 en cada destino; controles de pausa; scroll hacia abajo y vuelta al Hero; cambio a tema oscuro.
- Capturas a 390, 768 y 1440 px en `output/playwright/hangar-{ancho}.png`. Medición final sin overflow horizontal en los tres tamaños. Padding superior final: 18 px en móvil y 26 px en tablet/escritorio.
- Reduced motion: `animationName` de la armadura igual a `none`.
- Consola: advertencias de `THREE.Clock` obsoleto y del controlador WebGL en la narrativa preexistente; mensajes de liberación del contexto al navegar. No se realizó auditoría de rendimiento, contraste ni lectores de pantalla.

Limitaciones: estas páginas son presentaciones iniciales dentro de la SPA, no dominios externos independientes. Las áreas descritas son puntos de conversación para la demo; no se afirma disponibilidad de módulos concretos. El formulario no se volvió a probar visualmente con API simulada en esta intervención; sí pasó su regresión automatizada sin crear leads. No se repitieron todos los escenarios de pérdida de contexto de la narrativa anterior.

## Actualización: pulpo tecnológico como mascota

La versión de armaduras descrita arriba fue sustituida a petición del usuario por un pulpo inspirado en su referencia. `SectorMascot.tsx` reemplaza `ArmorFigure.tsx` tanto en el Hero como en las páginas de solución. Una sola mascota grande presenta el rubro elegido mediante una insignia con emblema propio, color ambiental y nombre. La apariencia blanca/dorada y los ojos azules se conservan entre especialidades. Se retiraron las tres vitrinas y el lenguaje de armaduras del Hero.

Asset generado con la herramienta integrada image_gen y referencia del usuario, no descargado. Archivos y prompt completo en `src/img/mascot/README.md`. La web sirve WebP con alpha de unos 422 kB, conservando el PNG original solo como fuente. No se añadieron dependencias. Es un render rasterizado que flota con CSS; no incluye articulación de tentáculos, rotación 3D real ni vestimentas distintas por rubro.

Verificación de esta actualización:
- Build y las siete pruebas existentes correctos; `git diff --check` correcto.
- Playwright: imagen cargada (1254 px de ancho natural), 13 selecciones y navegación a cada destino con mascota y un h1; retorno al inicio.
- Flechas siguiente/anterior: Comercial → Distribución → Comercial. Selección con Enter: Planta de producción.
- Pausa: `animationPlayState: paused`. Reduced motion: `animationName: none`, también tras recarga.
- 390, 768 y 1440 px: sin overflow horizontal una vez estabilizado el resize. Hubo una medición transitoria de overflow al redimensionar la narrativa GSAP preexistente; la medición posterior estable fue correcta sin cambios adicionales de CSS para ocultarlo.
- Tema claro y oscuro revisados; capturas en `output/playwright/octopus-{ancho}.png` y `output/playwright/octopus-dark.png`.
- Consola del recorrido: sin errores; advertencias preexistentes de Three.js/WebGL. No se repitió el formulario con API simulada, la pérdida de contexto WebGL ni una auditoría de accesibilidad o rendimiento.

## Actualización: trece pulpos con personalidad por rubro

Se generaron **13 renders independientes** a partir de la mascota base, uno por cada rubro del Hero. La versión actual sustituye el uso de una única imagen para todos los sectores descrito en el apartado anterior. El vestuario, accesorios y gesto diferencian ahora a cada personaje; se conservan el material blanco/dorado y los ojos azules para mantener una familia visual coherente.

El catálogo `src/data/sectorMascots.ts` relaciona slug, imagen y personalidad. `SectorMascot` lo utiliza tanto en el selector como en las páginas de solución. La base anterior queda disponible como fallback para futuras entradas sin render. Todos los actuales tienen imagen propia: una nueva prueba verifica correspondencia de las 13 entradas, archivos WebP válidos y hashes de contenido distintos.

Los originales PNG y sus WebP optimizados se guardaron en `src/img/mascot/sectors/`. El README de esa carpeta contiene la descripción de las trece personalidades; `prompts.json` conserva los prompts completos y `provenance.json` la correspondencia con los originales generados. Se usó image_gen integrado, sin nuevas dependencias ni descargas externas. Peso individual WebP: 384–570 kB; colección de aproximadamente 5,6 MiB. La carga inicial observada solicitó **una sola imagen** de la colección, no las trece.

Verificación realizada en esta actualización:
- `pnpm build`, `node tests/leads.test.mjs`, `node tests/experience.test.mjs`, `node tests/hangar.test.mjs`: correctos, ocho pruebas en total. `git diff --check` correcto.
- Playwright: selección de las 13 imágenes con decodificación correcta, 13 fuentes distintas y navegación a las 13 páginas, comprobando que cada destino mantiene el render elegido.
- Revisión visual de la colección en `output/playwright/pulpos-rubros.png` y capturas del Hero `personality-01.png` a `personality-13.png`.
- 390, 768 y 1440 px: sin overflow horizontal tras estabilizar el resize. Capturas `personalities-{ancho}.png`.
- Teclado: Enter selecciona Restaurantes. Pausa: `animationPlayState: paused`. Reduced motion: `animationName: none` en la transición de imagen. Cambio de tema capturado en `personalities-theme.png`.
- WebGL deshabilitado mediante simulación del navegador: narrativa en `data-quality: fallback`, mascota visible y selección de Agroindustria correcta.
- Sin errores JavaScript en el recorrido. Consola con las advertencias preexistentes de Three.js/WebGL; la primera apertura de la galería de QA produjo un 404 de favicon, corregido con favicon vacío en ese HTML de pruebas.

Límites: no se realizó auditoría de rendimiento o contraste, no se probaron lectores de pantalla y no se repitió la prueba visual del formulario con API simulada; la regresión automatizada del cliente de leads pasó. El movimiento sigue siendo flotación del render completo; no se generaron animaciones articuladas por personaje.

## Actualización: slider de vitrinas inspirado en un hangar

El Hero ahora presenta simultáneamente los pulpos en vitrinas iluminadas sobre plataformas, con el seleccionado más grande, brillante y adelantado. La galería ocupa todo el ancho; el texto introductorio queda encima y la ficha/CTA del seleccionado debajo. Se conserva el acceso directo por rubro y las páginas existentes.

Responsive: **4 vitrinas desde 1100 px y 3 por debajo**, incluidas tablet y móvil. La posición seleccionada es la segunda vitrina; en móvil queda centrada y en escritorio queda entre un vecino anterior y dos siguientes. Las flechas recorren circularmente los 13 rubros sin duplicar botones ni IDs. No hay rotación automática ni captura de rueda. La transición horizontal usa transformaciones CSS de 550 ms; la flotación se puede pausar. Reduced motion desactiva tanto flotación como transiciones.

Interacción: click en una vitrina, flechas anterior/siguiente, teclas izquierda/derecha/Inicio/Fin con foco en el carrusel, arrastre con mouse y deslizamiento táctil. `touch-action: pan-y` mantiene el desplazamiento vertical nativo. El gesto horizontal requiere más de 40 px y predominio sobre el eje vertical; se suprime el click posterior para evitar una segunda selección. Las vitrinas externas quedan fuera del árbol accesible y de la interacción. Solo la seleccionada entra en la secuencia de Tab; las teclas mueven también el foco al personaje nuevo.

La carga deja de ser de una sola imagen: se montan los 3/4 renders visibles y un vecino adicional a cada extremo (5/6 imágenes cercanas), asignando prioridad alta a la seleccionada y baja al resto. No se montan las trece imágenes a la vez ni se añadieron dependencias.

Verificación realizada:
- Build, regresión de leads, invariantes de experiencia y catálogo de mascotas: correctos, ocho pruebas. `git diff --check` correcto.
- Playwright: 1440 px → 4 visibles; 768 y 390 px → 3. Sin overflow horizontal en los tres tamaños. Borde responsive verificado: 1099 px → 3, 1100 px → 4.
- Las flechas recorrieron 13 selecciones distintas: vuelta a Comercial tras completar el catálogo y salto anterior de Comercial a Cochera.
- Teclado: Inicio → Comercial; Fin → Cochera; derecha desde Cochera → Comercial. Click en la vitrina vecina → Distribución.
- Arrastre real con mouse → Droguería; gesto táctil mediante eventos CDP → Ferretería. Repetición táctil tras ajuste de identificación del puntero → Droguería, con enlace verificado a «Gestión para droguerías».
- Transición normal medida: 0,55 s. Pausa: `animationPlayState: paused`. Reduced motion: transición 0 s y animación `none`.
- Cambio a tema oscuro capturado. WebGL simulado como no disponible: narrativa en fallback y slider operativo con 3 vitrinas, seleccionando Distribución.
- Sin errores JavaScript en el recorrido. Continúan las advertencias preexistentes de Three.js/WebGL.
- Capturas: `output/playwright/slider-1440.png`, `slider-768.png`, `slider-390.png` y `slider-dark.png`.

Límites: gestos probados en Chromium con mouse y entrada táctil simulada, no en un teléfono físico. No se realizó auditoría con lector de pantalla, de rendimiento ni contraste; no se repitió el formulario con API simulada porque no se modificó.

### Ajuste a cinco pulpos en escritorio

Por solicitud del usuario, desde 1100 px se muestran **5 vitrinas**, con el pulpo seleccionado en la tercera posición y dos vecinos a cada lado. Por debajo se mantienen 3, también con el seleccionado centrado. El cálculo de visibilidad y precarga ahora es simétrico: se montan 7 retratos cercanos en escritorio y 5 en tablet/móvil.

Verificación: `pnpm build` y `git diff --check` correctos. Playwright confirmó 5 visibles a 1440 y 1100 px, y 3 a 1099, 768 y 390 px; seleccionado centrado (desviación menor a 1 px) y sin overflow horizontal en los cinco anchos. Navegación circular comprobada: Comercial → anterior → Cochera → siguiente → Comercial. Capturas en `output/playwright/slider-five-{1440,768,390}.png`. No se repitieron las pruebas de formulario, gestos, temas ni fallback de la intervención anterior.

### Trece posturas individuales para los pulpos

Se regeneraron los 13 personajes a partir de su render por rubro para cambiar realmente la postura del cuerpo y los tentáculos. Las nuevas composiciones van desde el ofrecimiento hacia delante de Comercial hasta la postura recogida de Droguería, el cuidado de la planta en Agroindustria, la mirada elevada de Educación y la presentación frontal del conductor. Se conservan los materiales, vestuario y accesorios por sector. La diferencia está dibujada en cada render; no se obtiene girando la misma imagen mediante CSS.

La versión activa está en `src/img/mascot/sectors/poses-v2/`, con originales PNG, WebP de producción, prompts completos y procedencia. Se usó image_gen integrado para 13 ediciones independientes. Las imágenes anteriores se conservan sin sobrescribirlas. El catálogo `src/data/sectorMascots.ts` apunta a las nuevas rutas en el Hero y en las páginas de solución. Los 13 WebP suman 4.852.270 bytes y pesan entre 259.668 y 447.774 bytes cada uno.

Verificación de esta intervención:
- Build, cliente de leads, invariantes de narrativa y catálogo de mascotas: correctos, ocho pruebas. `git diff --check` correcto.
- Playwright recorrió las 13 selecciones, decodificó 13 fuentes distintas dentro de `poses-v2/` y verificó que los 13 destinos conservan la misma imagen seleccionada.
- 1440 px: 5 personajes visibles. 768 y 390 px: 3. Sin overflow horizontal en los tres tamaños; sin errores JavaScript en el recorrido.
- Revisión visual de la colección en `output/playwright/pulpos-posturas.png`, con capturas del Hero en `poses-slider-{1440,768,390}.png` y `poses-slider-variety.png`.
- La primera captura del Hero tras volver desde las páginas conservaba el scroll de retorno; se repitió desde el inicio para mostrar los personajes completos. El servidor anterior no estaba disponible y se reinició la vista previa local para completar la revisión.

Límites: son nuevas poses estáticas con la flotación CSS existente; no se generaron animaciones articuladas. La revisión se hizo en Chromium con reduced motion para comparar las imágenes sin movimiento. No se repitieron las pruebas de gestos, cambio de tema, pérdida de contexto WebGL, lector de pantalla ni formulario con API simulada, porque no se modificaron esas funciones.

### Cápsulas de exhibición: acabado de vidrio y metal

Se sustituyó el marco plano por una cápsula cilíndrica: corona superior metálica con superficie elíptica y luz inferior, vidrio con reflejos diagonales suaves, guías laterales y pedestal de varias capas con aro luminoso e indicadores. La seleccionada utiliza el color de su rubro. Los elementos son decorativos (`aria-hidden`) y se implementan en `src/components/hangar/capsules.css` sin nuevas imágenes, dependencias, Canvas ni filtros de desenfoque.

La imagen deja más espacio bajo la tapa y sobre el pedestal; se conservan las poses, la navegación y los cinco/tres personajes visibles. Verificación: `pnpm build` y `git diff --check` correctos. Playwright confirmó 5 visibles a 1440 px y 3 a 768 y 390 px, sin overflow horizontal; flecha siguiente cambió Comercial a Distribución. Capturas revisadas en `output/playwright/capsules-{1440,768,390}.png` y detalle en `capsule-detail.png`. No se añadieron ni repitieron pruebas automatizadas para este ajuste visual; no se repitieron formulario, gestos ni auditorías de contraste o rendimiento.

### Etiquetas por rubro

Las cápsulas muestran el nombre del rubro en la tapa en lugar de S01/S02. Se retiraron los alias como Impulso y Vector del catálogo activo, del pie del personaje, de su ficha y de las páginas de solución. Se adaptó la tipografía para etiquetas largas. Build, dos pruebas del catálogo y `git diff --check` correctos. Playwright revisó «Colegios profesionales» a 1440, 768 y 390 px sin overflow horizontal; no quedan nodos de alias ni de números de cápsula. Capturas en `output/playwright/sector-labels-{ancho}.png`. No se repitieron gestos ni formulario para este ajuste de nombres.

### Descripción y enlace propios bajo cada cápsula

Cada personaje ahora tiene una tarjeta con título del rubro, descripción breve y enlace «Explorar [rubro]». En escritorio/tablet la descripción y el botón aparecen al lado; en móvil se apilan para mantener legibilidad y un botón de al menos 44 px. Se reemplazó la ficha global del seleccionado por estas fichas individuales, dejando una solicitud de demo común debajo de la galería y un anuncio accesible del rubro seleccionado.

Las tarjetas son artículos: el botón de selección de cápsula y el enlace de navegación son hermanos, sin enlaces dentro de botones. Se mantienen 5/3 personajes, navegación del slider y las páginas por rubro. Verificación: build y `git diff --check` correctos. Playwright comprobó las 13 descripciones y enlaces «Explorar» con navegación a los 13 destinos; 5 visibles a 1440 px y 3 a 768 y 390 px, sin overflow horizontal, enlaces anidados ni errores JavaScript. Capturas `output/playwright/capsule-cards-{1440,768,390}.png`. No se repitieron formulario ni gestos táctiles en esta intervención.

### Módulos con símbolo + debajo de cada descripción

Se recuperaron los tres módulos de `capabilities` para cada rubro y se muestran en una lista semántica bajo su descripción, con el símbolo + en el color del sector. Cada lista conserva su enlace Explorar al lado en escritorio/tablet y debajo en móvil. Se amplió el área de texto sin cambiar el tamaño de las cápsulas. Build y `git diff --check` correctos. Playwright comprobó tres módulos en cada uno de los 13 rubros y revisó encaje de las tarjetas y overflow horizontal a 1440, 768 y 390 px. Capturas en `output/playwright/sector-modules-{ancho}.png`. No se repitieron formulario ni gestos para este ajuste de contenido.

### Selección inicial aleatoria

El Hero elige al montar un índice aleatorio entre los rubros disponibles, en lugar de iniciar siempre en Comercial. Se calcula una sola vez mediante el inicializador de estado; los cambios de pausa o tamaño de pantalla no vuelven a sortear la selección. Al recargar o regresar al inicio tras desmontarse el Hero, se realiza una nueva elección. Una selección aleatoria puede repetir el rubro anterior. Build y `git diff --check` correctos; no se repitió la validación visual para este cambio puntual.

### Flechas laterales junto a los pulpos

Se trasladaron los controles anterior/siguiente desde debajo de las tarjetas a ambos costados de las cápsulas, centrados a la altura de los personajes. Usan cheurones SVG, foco visible y un área de interacción mínima de 44 × 44 px. El contador permanece debajo. Se reservan márgenes adaptables para que las flechas estén dentro de pantalla sin cubrir los personajes. Entre 1100 y 1279 px las tarjetas apilan descripción y botón para evitar recortes con los cinco personajes.

Build y `git diff --check` correctos. Playwright verificó dos flechas dentro del viewport, navegación siguiente/anterior y ausencia de overflow horizontal a 1920, 1440, 1100, 768 y 390 px. Tras detectar texto demasiado alto a 1100 px, se ajustó esa franja y se comprobó el encaje de los 13 rubros. Capturas en `output/playwright/side-arrows-{1440,768,390}.png`. No se repitieron las pruebas de gestos ni formulario para este cambio de posición de controles.

### Narrativa retirada del inicio y reservada para páginas por rubro

Se retiraron la importación y el montaje de `SayriExperience` en HomePage. Todo `src/experience/` permanece guardado, con instrucciones para reutilizarlo en `src/experience/README.md`; no se activó aún en las páginas de solución. Se conservaron las anclas antiguas como marcador y el enlace del Hero ahora dice «Conoce la plataforma». Los estilos compartidos del CTA y anclas se trasladaron de `experience.css` a `brand.css` para que sigan aplicándose sin importar la narrativa.

Verificación: build, tres pruebas de narrativa conservada y `git diff --check` correctos. La salida de producción ya no incluye los chunks de escena, Three.js ni GSAP. Playwright confirmó ausencia de narrativa, Canvas y pin-spacer, un h1 y ausencia de overflow a 1440, 768 y 390 px. La segunda sección visible pasa a ser «Diseña, construye y controla tu empresa desde un solo lugar». El enlace del Hero llega a `#despues-de-la-historia` y la antigua ancla `#historia-sayri` se conserva. No se repitió el formulario ni se validó la narrativa en páginas sectoriales porque esa adaptación queda para trabajo futuro.

### Presentación interactiva de la plataforma después del Hero

Se sustituyó el bloque de título y tres acciones por `PlatformOverview`, una sección de dos columnas con el título «Tu operación conectada. Tu empresa bajo control.», explicación, CTA de demo existente y enlace a `#plataforma`. El segundo panel muestra el núcleo SAYRI conectado a Ventas, Inventarios, Operaciones, Finanzas e Inteligencia. Cada botón cambia una ficha HTML con explicación y tres capacidades. El grupo admite Tab/Enter y flechas, Inicio/Fin; anuncia cambios con aria-live y conserva el id del título anterior.

El gráfico utiliza HTML/SVG, logos locales y CSS; no añade dependencias, descargas, Canvas ni vuelve a activar la narrativa reservada. Solo la conexión seleccionada tiene movimiento suave de guiones, desactivado con reduced motion. Ambos temas tienen colores propios; en móvil texto y panel se apilan. Se acotó el diagrama a 420 px para reducir la altura respecto de la primera implementación.

Verificación realizada:
- `pnpm build`, `node tests/leads.test.mjs`, `node tests/experience.test.mjs`, `node tests/hangar.test.mjs`: correctos, ocho pruebas. `git diff --check` correcto.
- Playwright: las cinco selecciones cambiaron el nombre, título, explicación y tres capacidades; tecla Fin seleccionó Inteligencia y derecha volvió a Ventas.
- Demo conserva su URL configurada de WhatsApp (no se envió mensaje); el enlace secundario llega a `#plataforma`.
- Sin overflow horizontal a 1440, 768 y 390 px en tema claro y oscuro. Alturas finales de la sección: 786, 727 y 1128 px respectivamente; en móvil la altura incluye ambas columnas apiladas.
- Con movimiento normal la conexión usa `platform-flow`; reduced motion devuelve `animationName: none`. Sin errores JavaScript en el recorrido.
- Capturas finales: `output/playwright/platform-{light,dark}-{1440,768,390}.png`. Se ocultó la cabecera únicamente durante esas capturas para evitar que el sticky tape el recorte del componente.

No se realizó auditoría de contraste, lector de pantalla ni rendimiento; no se repitió la prueba visual del formulario con API simulada. La explicación es una presentación general de áreas de gestión, no un panel conectado a datos reales.

### Filosofía presentada como método de trabajo

Se reemplazó el bloque `.philosophy` por `WorkingMethod`: título de mayor ancho «Una mejor manera de trabajar empieza por entenderte», explicación y tres pasos semánticos en una lista ordenada: Entendemos, Simplificamos y Conectamos. Una línea con puntos enlaza los pasos horizontalmente en escritorio/tablet y verticalmente en móvil. El cierre conserva «La tecnología se adapta a las personas».

Cada paso tiene un gráfico SVG propio (personas/conversación, simplificación de un recorrido y conexión de información), decorativo y sin fondo opaco. No se requirieron imágenes rasterizadas ni generación de imágenes. Se implementó con HTML/CSS/SVG sin dependencias adicionales. IntersectionObserver activa una entrada breve por paso y se limpia al desmontar. El contenido es visible por defecto cuando no hay observador; reduced motion desactiva todas las entradas y el trazado de la línea.

Verificación:
- Build, pruebas de leads, narrativa conservada y catálogo de mascotas: correctos, ocho pruebas. `git diff --check` correcto.
- Playwright: tres pasos presentes a 1440, 768 y 390 px en ambos temas, sin overflow horizontal ni errores JavaScript. Alturas de sección: 763, 770 y 1305 px respectivamente; la altura móvil incluye los tres pasos apilados.
- Scroll con movimiento normal: los tres pasos recibieron la clase de entrada al verse; reduced motion devolvió `animationName: none`.
- Capturas revisadas en `output/playwright/method-{light,dark}-{1440,768,390}.png`. La cabecera sticky se ocultó únicamente durante las capturas del componente.

Límites: no se realizaron auditorías de contraste, lector de pantalla o rendimiento ni se repitió el formulario con API simulada. El flujo de contacto y la narrativa reservada no se modificaron.

### Retoques de legibilidad del método

Se ampliaron las etiquetas de los pasos (10 px en escritorio, 8 en tablet y 9 en móvil), se aumentó el trazo SVG de 1,6 a 2 px y se aclararon sus líneas secundarias. Se acercaron los gráficos a la línea numerada y se retiró el texto redundante de la derecha del cierre. Build y `git diff --check` correctos. Playwright revisó etiquetas y gráficos a 1440, 768 y 390 px, sin overflow horizontal; el nodo del texto retirado ya no existe. Capturas en `output/playwright/method-refined-{ancho}.png`. No se repitieron las pruebas funcionales para este cambio de presentación.

### Tres ilustraciones de la mascota para el método

Se generaron tres imágenes con fondo transparente de la mascota SAYRI para Entendemos, Simplificamos y Conectamos. Representan escucha y notas; transformación de un enredo en tres bloques ordenados; y un núcleo que conecta productos, equipo e indicadores. Se usó image_gen integrado con la mascota base como referencia, una llamada por imagen. Los PNG originales, WebP, prompts completos y procedencia están guardados en `src/img/mascot/method/`.

Las imágenes sustituyen los tres gráficos SVG dentro de `WorkingMethod`, conservando el icono de cierre y la línea numerada. Altura visual: 240 px en escritorio, 195 en tablet y 200 en móvil, con object-fit contain. Todas mantienen 1254 × 1254 px y transparencia. Las versiones web suman 1.168.848 bytes, se cargan mediante loading="lazy" y reservan dimensiones para mantener estable el contenido. No se añadieron dependencias.

Verificación: build, pruebas de leads, narrativa y catálogo de mascotas correctos (ocho pruebas), y `git diff --check` correcto. Playwright decodificó las tres imágenes con ancho natural de 1254 px a 1440, 768 y 390 px en ambos temas, sin overflow horizontal ni errores JavaScript. Se revisaron las capturas de la sección en `output/playwright/method-mascots-{light,dark}-{1440,768,390}.png`. La cabecera sticky se ocultó únicamente para los recortes. No se repitieron la animación de entrada ni el formulario con API simulada; no se modificaron esas funciones.

### Comparación interactiva de situaciones de la operación

Se sustituyó `.problem` por `OperationEvolution`, con cinco botones: Pedidos por mensaje, Doble digitación, Información aislada, Reportes manuales y Decisiones tardías. Cada selección cambia los dos paneles, sus recorridos de tres nodos, la explicación y una frase de resultado. El panel actual presenta registros dispersos; el de SAYRI muestra un recorrido ordenado. Son ejemplos ilustrativos de procesos, no pantallas del producto ni garantías de resultados.

Se generó un pulpo con fondo transparente como puente entre los paneles. Original, WebP, prompt completo y procedencia se conservan en `src/img/mascot/evolution/`; se usó image_gen integrado. No se añadieron dependencias ni Canvas. La escena funciona con HTML/CSS y una transición breve al cambiar la selección, desactivada con reduced motion. La comparación se anuncia con aria-live; los botones permiten Tab, clic, flechas e Inicio/Fin. El cierre enlaza a `#contacto`.

Verificación realizada:
- Build, regresión de leads, narrativa reservada y catálogo de mascotas correctos (ocho pruebas). `git diff --check` correcto. Se confirmó que el WebP terminado forma parte del build final.
- Playwright verificó las cinco selecciones y sus títulos distintos, con tres nodos por panel. Fin seleccionó decisiones tardías y derecha volvió a pedidos.
- Temas claro/oscuro a 1440, 768 y 390 px: sin overflow horizontal ni errores JavaScript. Mascota decodificada correctamente y transparencia revisada en las capturas.
- Reduced motion: `animationName: none`. Enlace de cierre comprobado a `#contacto`, sin enviar formulario ni crear leads.
- Capturas revisadas en `output/playwright/evolution-{light,dark}-{1440,768,390}.png`; cabecera sticky oculta solo durante los recortes.

Límites: no se realizó auditoría de contraste, lectores de pantalla o rendimiento, ni se repitió el formulario con API simulada. En móvil los dos paneles se apilan y la mascota los enlaza verticalmente; en tablet y escritorio se mantienen a ambos lados de ella.

### Crecimiento progresivo como recorrido explorable

Se sustituyó `.scale` por `ProgressiveGrowth`, conservando `id="procesos"`. El título es «Empieza con un proceso. Crece a tu ritmo». Los siete niveles —Dato, Microproceso, Proceso, Capacidad, Área, Empresa e Inteligencia— son botones que actualizan una explicación, ejemplo y tres conceptos relacionados. El mismo recorrido comienza con producto/cantidad/cliente y llega al análisis de resultados. Se indica expresamente que puede comenzarse en cualquier nivel y que no es necesario implementar todo a la vez.

Un núcleo SVG añade piezas y conexiones según el nivel y permite retroceder. La mascota generada tiene una postura nueva de construcción, con un tentáculo levantando una pieza y otros sujetando bloques. Se usó image_gen integrado; original PNG, WebP, prompt y procedencia quedan en `src/img/mascot/growth/`. No se añadieron dependencias, Canvas, autoplay ni captura de rueda. En móvil los niveles aparecen en una lista vertical y la ficha, el gráfico y el pulpo se apilan.

Verificación:
- Build, regresión de leads, narrativa reservada y catálogo de mascotas: correctos, ocho pruebas. `git diff --check` correcto.
- Playwright: siete selecciones con sus ejemplos correspondientes. El diagrama pasó de 1 a 7 nodos activos y de 0 a 6 conexiones; cada nivel coincidió con el estado esperado.
- Teclado: Fin seleccionó Inteligencia; derecha volvió a Dato. El cierre llega a `#contacto`, sin enviar formulario ni crear leads.
- Temas claro/oscuro a 1440, 768 y 390 px sin overflow horizontal. La imagen se decodificó con 1254 px de ancho natural.
- Reduced motion: la transición de la ficha devolvió `animationName: none`. Sin errores JavaScript en el recorrido.
- Capturas revisadas: `output/playwright/growth-{light,dark}-{1440,768,390}.png`; cabecera sticky oculta solo durante los recortes.

Límites: los nodos son una representación conceptual, no un conteo de módulos contratados o desplegados. No se realizaron auditorías de contraste, rendimiento o lector de pantalla; no se repitió el formulario con API simulada. La mascota no cambia de pose por nivel ni tiene articulación animada; es un render nuevo y diferente de los anteriores.

### Interacción explícita de los niveles

Los siete niveles ahora son tarjetas completas con un ejemplo y la acción «Ver ejemplo →». La tarjeta activa muestra «Explorando ✓»; se reforzaron bordes, contraste y estados hover/foco. Se añadieron controles Anterior y Siguiente nivel, con límites deshabilitados. En móvil, la selección solicita foco y desplazamiento al detalle; reduced motion evita el desplazamiento animado.

Verificación: `pnpm build`, ocho pruebas existentes y `git diff --check` correctos. Playwright confirmó selección de Proceso a 1440, 768 y 390 px sin overflow horizontal, avance a Capacidad y regreso a Proceso. Capturas disponibles en `output/playwright/growth-cards-{light,dark}-{1440,768,390}.png`; se revisaron visualmente las capturas oscuras de escritorio y móvil. No se realizó una auditoría con lector de pantalla.

### Recorrido de un pedido

La cuadrícula estática se sustituyó por `OrderJourney`: ocho tarjetas nativas conectadas, un ejemplo de 20 unidades y detalle con información recibida, información entregada y equipo responsable. La secuencia sigue dos filas en escritorio y una columna en móvil. Selección explícita, controles Anterior/Siguiente con extremos deshabilitados, flechas de teclado e Inicio/Fin; en móvil se enfoca el detalle y se desplaza hasta él. Reduced motion evita desplazamiento animado y transiciones. Se reutiliza la mascota local Conectamos, sin nuevos assets ni dependencias. El CTA conserva `#contacto`.

Verificación: build y ocho pruebas existentes correctos; `git diff --check` sin errores. Playwright recorrió las ocho etapas, verificó el extremo final, regreso a Analítica y selección por tecla Fin. Ambos temas a 1440, 768 y 390 px sin overflow horizontal; foco móvil confirmado en `journey-detail`. Sin errores JavaScript tras recargar la página; el log previo contiene errores transitorios de HMR durante la creación de los archivos. Capturas en `output/playwright/order-journey-{dark,light}-{1440,768,390}.png`, con revisión visual del escritorio oscuro. No se probaron lector de pantalla ni formulario con API simulada en esta iteración. El recorrido es ilustrativo y no promete que todas las etapas estén implementadas automáticamente para cada cliente.


### Ocho mascotas por etapa del pedido

Se generaron ocho renders con imagegen integrado: Cliente, Pedido, Stock, Procesamiento, Facturación, Cobranza, Analítica y Decisión, cada uno con distinta postura y accesorios. Originales PNG y WebP de 1254 × 1254 con alpha verificado en `src/img/mascot/journey/`; prompts y procedencia en `generation.json`. WebP: 356–439 KiB por imagen. La misma selección del detalle controla la imagen al usar tarjetas, Anterior/Siguiente y teclado. Entrada CSS de 280 ms, desactivada con reduced motion; relación de aspecto fija para reservar espacio. Imágenes decorativas con alt vacío.

Validación: build, ocho pruebas existentes y diff check correctos. Playwright en localhost:5180 confirmó ocho URLs distintas con decodificación correcta; Anterior cambió a Analítica, Siguiente a Decisión e Inicio a Cliente. A 1440, 768 y 390 px no hubo overflow y reduced motion devolvió animationName none. Capturas `output/playwright/journey-mascot-{1440,768,390}.png`; revisión visual del escritorio claro y de los ocho renders originales. No se realizó auditoría de rendimiento o lector de pantalla.


### Cierre del recorrido

Se sustituyó el footer interno por un contenedor con estilos propios para evitar heredar padding y fondo del pie de página general. Mensaje con jerarquía, texto de apoyo y CTA sólido «Aplicarlo a mi negocio» hacia #contacto. Móvil: disposición vertical y botón de ancho completo; foco visible y reduced motion. Se eliminaron estilos obsoletos del footer anterior.

Build correcto. Playwright verificó ambos temas a 1440, 768 y 390 px sin overflow y destino #contacto preservado. Botón de 211 px en escritorio/tablet y 292 px en móvil, altura mínima observada de 55 px. Capturas journey-closing-{dark,light}-{1440,768,390}.png en output/playwright; revisión visual de escritorio y móvil oscuros. No se repitieron pruebas de formulario ni auditoría de accesibilidad.


### Capacidades reservadas para páginas por rubro

Se retiró de Home la sección «Todo se conecta cuando hace falta». Contenido conservado para reutilización: Comercial (Clientes, Ventas, Pedidos, CRM); Operaciones (Compras, Productos, Inventarios); Finanzas (Caja, Facturación, Cuentas por cobrar); Gestión (Usuarios, Permisos, Configuración); Inteligencia (Reportes, Dashboards, Analítica).

El ancla #plataforma ahora pertenece a PlatformOverview. Su enlace interno Explorar la plataforma apunta a #platform-modules, el panel interactivo, para evitar un enlace a sí mismo. OrderJourney continúa directamente con Operación móvil. Verificación: build de producción y diff check.


### Presentación de SAYRI móvil

Se reemplazó el teléfono esquemático por MobileOperation, con nuevo texto, Clientes/Pedidos/Stock y CTA a #contacto. Mascota y teléfono generados mediante imagegen integrado; PNG original y WebP en src/img/mascot/mobile, prompt completo en generation.json. Composición SVG con AppHome.jpeg original en la pantalla; clips conservan tentáculos y notch por delante. La captura muestra acceso por RUC, no una pantalla operativa. Flotación CSS de seis segundos con movimiento reducido sin animación.

Build y ocho pruebas existentes correctos; diff check correcto. Playwright: ambos temas a 1440, 768 y 390 px sin overflow, CTA #contacto y animationName none bajo reduced motion. Capturas mobile-operation-{dark,light}-{1440,768,390}.png y mobile-operation-final-{1440,390}.png en output/playwright. Revisión visual de escritorio y móvil; no auditoría de lector de pantalla ni rendimiento ni repetición del formulario con API simulada.


### Retiro de cinco secciones de Home

Por solicitud se retiraron la gráfica de información por área, SAYRI AI, el listado de ecosistema por sector, el caso LOPESA y el CTA final azul. Se limpiaron imports sin uso, enlaces Sayri AI/Casos de cabecera y pie; Sectores ahora apunta al hangar mediante #sectores. Se conserva el formulario de contacto y los CTA restantes. Build y diff check correctos; comprobación de código de las cinco ausencias y referencias de navegación. No se repitió validación visual en esta eliminación.


### Ecosistema de ocho tecnologías

TechnologyEcosystem sustituye el listado de herramientas. Nueva mascota frontal con ocho puntas visibles, generada con imagegen integrado; se corrigieron las primeras versiones de seis brazos. Original y WebP alpha en src/img/mascot/technology; prompts/procedencia en generation.json. WebP: 512.73 kB en build. Emblemas HTML independientes para AWS, PostgreSQL, Python, Django, React, React Native, Git y CI/CD. SVG de cinco marcas desde Simple Icons; origen documentado en src/img/technology/README.md. AWS es marca tipográfica con sonrisa; CI/CD es un ciclo propio. No se añadieron dependencias.

Botones nativos con selección aria-pressed, detalle aria-live, flechas e Inicio/Fin. Flotación independiente en escritorio; móvil presenta la mascota arriba y ocho controles en dos columnas, con foco y desplazamiento al detalle al seleccionar. Reduced motion desactiva flotación y suavizado.

Validación: build, ocho pruebas existentes y diff check correctos. Playwright comprobó las ocho selecciones, Inicio AWS y Fin CI/CD, ambos temas a 1440, 768 y 390 px sin overflow horizontal. Foco móvil en technology-detail y animationName none con reduced motion confirmados. Capturas technology-{dark,light}-{1440,768,390}.png en output/playwright; revisión visual de escritorio y tablet oscuros. No se realizaron auditorías de lector de pantalla, marcas o rendimiento.


### Corrección anatómica de la mascota tecnológica

La versión inicial tenía dos extremos laterales inferiores sin unión al cuerpo; la revisión anterior no detectó el defecto. Se corrigió con imagegen para añadir segmentos articulados continuos hasta el cuerpo, conservando ocho puntas y la pose frontal. Nuevo original sources/nucleo-v2.png y WebP nucleo-v2.webp; anterior conservado. Prompt en repair-v2.json. Alpha verificado y build/diff check correctos. Playwright confirmó el nuevo asset a 1440, 768 y 390 px sin overflow; capturas technology-repair-{1440,768,390}.png en output/playwright. Revisión visual de la imagen generada y escena de escritorio. Sin cambios en lógica de selección ni nueva auditoría de accesibilidad.

### Preguntas frecuentes: distribución y lectura
Se reemplazó el bloque estrecho por `FrequentlyAskedQuestions`, con un contenedor de 1200 px, dos columnas desde 768 px y una columna en móvil. Acordeón nativo `details/summary`, primera respuesta abierta, grupo exclusivo, foco visible e indicadores +/− decorativos. Se ampliaron las respuestas sin prometer capacidades fuera del alcance acordado y se reutilizó la URL de WhatsApp configurada.

Verificación: `pnpm build` y `git diff --check` correctos. Playwright completó la interacción con el acordeón y guardó capturas a 390, 768 y 1440 px, sin desbordamiento horizontal en ninguno de esos tamaños. Capturas en `output/playwright/faq-*.png`. No se enviaron formularios ni mensajes.

### Contacto: conversación con menor fricción
Se simplificó `ContactForm`: elección WhatsApp/correo con un único dato de contacto obligatorio; nombre y mensaje opcionales, sin apellido visible. Las áreas de interés se incorporan a `NeedDescription`, conservando el contrato público y sin cambiar el backend. El texto libre admite 4800 caracteres para reservar espacio a las selecciones dentro del límite de 5000. Se añadieron pasos de seguimiento, tarjeta y alternativa de WhatsApp configurada. No se añadieron promesas de plazo ni de tratamiento de datos no verificadas.

Verificación: build correcto y tres pruebas del cliente público aprobadas. Playwright con API interceptada confirmó validación del contacto vacío, envío solo de teléfono y selección, envío solo de correo y éxito. Capturas a 390, 768 y 1440 px sin overflow horizontal en `output/playwright/contact-*.png`. No se crearon leads reales. Las pruebas unitarias existentes cubren conservación de datos ante fallo de red; no se repitió ese escenario en navegador.

### Paleta base #07121c
Se centralizó la paleta en `src/styles/palette.css`, importada después de los estilos anteriores: fondo #07121c, superficie #111c25, elevado #1b252e, hover #252e37 y borde #3e4750. Las superficies oscuras de las secciones principales comparten la base del Hero y los componentes consumen los mismos tokens. El tema claro conserva superficies claras y usa la base para la tinta. Los colores específicos de rubros y avisos se conservan. Build y diff check correctos. Playwright comprobó los fondos efectivos, detectó excepciones de especificidad en WorkingMethod y tokens por sección, corregidas en la misma hoja. No se afirma auditoría completa de contraste.

### Elecciones / Suffrage
Se añadió el rubro Elecciones al catálogo, al selector de especialidades y al hangar, con ruta propia `/soluciones/elecciones`, SEO y sitemap. Especialista «Coordinador electoral», personalidad «Imparcial · Organizado», pulpo con urna y checklist generado mediante imagegen integrado. WebP RGBA de 1254 × 1254, 447.99 kB en build, en `src/img/mascot/sectors/poses-v2/elecciones.webp`; prompt completo y procedencia en `elecciones-generation.json`.

La página desarrolla gestión electoral, candidaturas, padrón, votación, resultados, trazabilidad, seis áreas escolares, cinco pasos y público objetivo. Explica de forma visible la votación asistida e identificada y ofrece el detalle de funciones no incluidas según el adjunto del usuario. Reutiliza navegación, pie, Seo, SectorMascot y CTA existente de demostración; el contacto sigue en la portada. No añade dependencias ni modifica el backend.

Verificación: `pnpm build`, tres pruebas de leads, tres de experiencia y dos del hangar correctos; `git diff --check` correcto. Se actualizó la cantidad esperada del hangar a 14. Playwright ejecutó capturas a 390, 768 y 1440 px en ambos temas (`output/playwright/elecciones-*.png`), navegación de funcionalidades, apertura del detalle de alcance, emulación reduced motion y navegación desde el selector Elecciones hasta su página. Revisión visual directa de la captura móvil clara y de la mascota generada. La consola capturada solo registra el aviso informativo de React DevTools. No se enviaron formularios, no se crearon leads, no se hizo una auditoría completa de accesibilidad o rendimiento ni se verificó un backend electoral.

### Cocheras: presentación completa del rubro
`/soluciones/cocheras` ahora tiene página propia con la mascota existente, nueve áreas funcionales, beneficios y recorrido de cinco pasos. Incluye ejemplo de 75 minutos = 2 horas cobrables tras descontar 10 minutos, condiciones de liberación sin cobro, servicios, pagos, comprobantes y ajustes. El alcance explica dependencias tributarias, promoción específica, conexión pendiente de códigos de barras/ticket de ingreso y funciones no implementadas según el adjunto. Se sustituyó «Caja y abonados» por «Cobros y comprobantes» en el hangar. Catálogo disponible y sitemap actualizados, sin nuevas dependencias ni cambios de backend.

Verificación: build, ocho pruebas existentes (leads, experiencia y hangar) y diff check correctos. Playwright verificó 390, 768 y 1440 px en ambos temas: sin overflow horizontal, un h1 e imagen cargada. Comprobó enlace a funcionalidades, apertura del alcance, movimiento reducido (animationName none), URL del CTA y navegación desde el catálogo. Capturas `output/playwright/cocheras-{light,dark}-{390,768,1440}.png`; revisión visual directa de escritorio oscuro. Consola sin errores, solo aviso React DevTools. No se enviaron formularios ni se verificaron operaciones del backend de cochera; no se realizó auditoría completa de accesibilidad o rendimiento.

### Arquitectura web en la presentación de plataforma
Se actualizó `PlatformOverview` con «Tu empresa contigo. Desde donde estés», acceso web sin instalación de escritorio y condiciones de conexión/permisos. El diagrama ofrece computadora, tablet/celular, app e integraciones, con detalle interactivo y referencias discretas a Django, React y React Native. Conserva los IDs `plataforma`, `platform-modules` y `platform-module-detail`; el CTA de exploración apunta al nuevo bloque `platform-benefits`.

Se añadieron seis ventajas: acceso, escalabilidad, actualizaciones centralizadas, desarrollos comunes entre empresas, componentes reutilizables y conexión web/app. El texto distingue capacidad de usuarios simultáneos según infraestructura y carga, y beneficios compartidos según módulos/configuración. No promete concurrencia ilimitada ni superioridad general frente a PHP. Sin dependencias nuevas, assets externos ni cambios de backend.

Verificación: build y las ocho pruebas existentes correctos; diff check correcto. Playwright verificó 390, 768 y 1440 px en ambos temas, sin overflow horizontal; las cuatro selecciones, Inicio/Fin, flecha derecha con retorno al primero, enlace al bloque de ventajas, seis tarjetas, CTA existente y reduced motion (animationName none). Capturas `output/playwright/architecture-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil oscuro y tablet claro. No se envió formulario ni se midió concurrencia, disponibilidad o rendimiento de la plataforma empresarial; no se realizó auditoría completa de accesibilidad.

### Separación visual de secciones de portada
Se añadió `home-page` y una hoja aislada `home-sections.css`: fondos alternados blanco/gris azulado en claro y base/superficie en oscuro, con divisores de 1 px. Hangar y metodología conservan su identidad oscura; se ajustaron superficies de tarjetas en los bloques alternados oscuros para mantener profundidad visual. Se conserva contenido, navegación, animación y espaciado de los componentes.

Verificación: build y diff check correctos. Playwright confirmó fondos efectivos y divisores, y ausencia de overflow horizontal a 390, 768 y 1440 px en ambos temas. Capturas completas `output/playwright/sections-{light,dark}-{390,768,1440}.png`; revisión visual directa de la portada móvil oscura. Cambio únicamente visual, sin nuevas pruebas unitarias ni envío de formularios; no se hizo auditoría completa de contraste.

### Header y navegación por rubros
Header de 96 px en escritorio y 80 px en móvil/tablet; logo con contenedor de 184 px en escritorio, 160 px en tablet y 148 px en móvil. Se eliminó el control visible Tema y su callback, conservando el tema guardado. Soluciones abre un panel de tres columnas con los 15 rubros de `solutions`, sus rutas y acceso al catálogo completo. Bajo 1100 px se integra al menú desplegable con scroll limitado al alto disponible; dos columnas en tablet y una en móvil. Navegación semántica con botones disclosure, aria-expanded, indicador de ruta actual, foco visible y cierre por Escape, salida del foco, clic exterior, selección y cambio del breakpoint. CTA existente conservado.

Verificación: build, dos pruebas de hangar y diff check correctos. Playwright verificó ambos temas a 390, 768 y 1440 px sin overflow horizontal, tamaños efectivos del logo, 15 enlaces y ausencia del botón Tema. Confirmó los 15 destinos y sus h1 después del render, cierre al navegar en móvil, cierre con Escape devolviendo foco y cierre al pulsar fuera. Capturas `output/playwright/header-{light,dark}-{390,768,1440}.png`; revisión visual directa de escritorio y móvil oscuros. Consola sin errores, solo aviso React DevTools. No se enviaron formularios ni se hizo auditoría completa de accesibilidad.

### Opciones prioritarias del header
Se simplificó la navegación a Plataforma, Soluciones (con los 15 rubros), Cómo trabajamos y Contacto, manteniendo el CTA de demo. Se añadió el ancla `como-trabajamos` con scroll-margin de 110 px, conservando las anclas anteriores de procesos, sectores y FAQ. Build y diff check correctos. Playwright verificó navegación desde la página de Cocheras a metodología y desde el menú móvil a contacto, con cierre del menú y sin overflow a 390 px. No se añadieron pruebas unitarias para este cambio de enlaces.

### Header con acceso a todas las secciones
Plataforma se convirtió en un desplegable con Arquitectura web, Evolución, Crecimiento, Recorrido de un pedido, App móvil y Tecnología. Soluciones conserva los 15 rubros e incorpora el acceso al hangar. Cómo trabajamos, Preguntas frecuentes y Contacto quedan como enlaces directos, junto al CTA de demo. Se añadieron anclas a evolución, recorrido, app y tecnología, conservando las existentes. Un único estado permite abrir solo un panel; Escape devuelve el foco al botón correspondiente.

Verificación: build y diff check correctos. Playwright comprobó las diez anclas de la portada, presencia de los 15 rubros, exclusividad de paneles y foco con Escape. Sin overflow horizontal en ambos temas a 390, 768, 1100 y 1440 px. Capturas `output/playwright/header-all-{light,dark}-{390,768,1100,1440}.png`; revisión visual directa de escritorio y móvil oscuros. No se añadieron dependencias ni pruebas unitarias para este cambio de navegación; sin auditoría completa de accesibilidad.

### Footer reorganizado
Se sustituyó el pie anterior por cuatro bloques: marca con logo de 190 px, ocho enlaces a plataforma, los 15 rubros y contacto con CTA de demo. Fondo #111c25 en ambos temas, divisor superior y línea final con derechos y acceso al hangar. En tablet usa dos columnas y en móvil apila los bloques, manteniendo enlaces en dos columnas. Enlaces externos conservan destinos configurados y apertura segura. Estilos aislados en `footer.css`; sin dependencias ni cambios en el formulario.

Verificación: build y diff check correctos. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow horizontal, navegación visible en móvil, 15 rubros y existencia de las ocho anclas. Probó navegación a Cocheras y regreso a contacto, y verificó la URL del CTA. Capturas `output/playwright/footer-{light,dark}-{390,768,1440}.png`; revisión visual directa de escritorio y móvil oscuros (la captura del elemento móvil, más alto que el viewport, incluye superposición del header sticky). Se añadió margen final para evitar solapar el enlace inferior con el botón flotante en escritorio. No se enviaron formularios ni se realizó auditoría completa de accesibilidad.

### Footer compacto
Se redujeron padding, márgenes, tamaño del logo y separación entre enlaces, conservando todos los destinos. Plataforma usa dos columnas también en tablet. Build y diff check correctos. Playwright verificó 390, 768 y 1440 px sin overflow, con alturas respectivas de 1054, 605 y 383 px; capturas `output/playwright/footer-compact-{390,768,1440}.png`. No se repitieron las pruebas de navegación ya realizadas para el footer, dado que solo cambiaron estilos.

### Alineación del logo del footer
El PNG contiene márgenes transparentes (620×292, contenido alpha en 29,54–591,238). Se compensaron mediante un contenedor CSS con proporción 562/184, conservando el archivo original y su proporción. Logo visible de 180 px en escritorio/tablet y 160 px en móvil, alineado al texto. Build y diff check correctos; capturas Playwright `output/playwright/footer-logo-{390,768,1440}.png`.

### Órbita 3D en Soluciones
Se recuperó `SectorSphere` y se integró en `/soluciones` mediante `SolutionsOrbit` con carga diferida, logo central, distribución esférica Fibonacci de los 15 rubros y giro reversible mediante arrastre en dispositivos con puntero preciso. Botón para pausar/reactivar; la animación se detiene fuera del viewport o con pestaña oculta. Canvas único, frameloop demand, DPR 1–1.5, sin sombras ni postprocesado, texturas de texto generadas localmente con fuentes del sistema y liberadas al desmontar. No se descargan fuentes ni assets externos ni se añaden dependencias.

Reduced motion, falta de WebGL2, errores de carga/render y pérdida de contexto conservan el núcleo y el listado HTML de 15 enlaces, siempre disponible. Se conserva el scroll nativo en pantallas táctiles (sin controles de arrastre de Three en puntero grueso). El Canvas es decorativo para tecnologías de asistencia; la navegación por teclado utiliza el listado.

Verificación: build, tres pruebas de experiencia, dos de hangar y diff check correctos. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow, pausa, retirada del Canvas con reduced motion, enlace al listado y navegación a Cocheras. Se simularon evento de pérdida de contexto y ausencia de WebGL, conservando 15 enlaces. Capturas `output/playwright/orbit-{light,dark}-{390,768,1440}.png`; revisión visual de escritorio oscuro motivó ampliar etiquetas y corregir padding superior; captura final `orbit-final-1440.png`. Consola sin errores, con advertencias THREE.Clock de la dependencia y GPU ReadPixels durante capturas. No se verificaron todos los clics por raycasting ni se midieron FPS o memoria. Chunks 3D diferidos suman aproximadamente 917 kB sin gzip (245 kB gzip) según build; no se afirma auditoría de rendimiento.

### Órbita a pantalla completa
Se cambió la introducción de dos columnas por título superior y órbita de ancho completo, con altura `100svh` menos el header (96 px escritorio / 80 px móvil). Se conserva altura mínima para los controles y el scroll nativo hacia el listado. El anillo decorativo queda recortado dentro de la visual para evitar overflow móvil.

Build y diff check correctos. Playwright verificó panel de ancho 390/768/1440 px y alto aproximado 920/920/904 px en viewport de 1000 px. Prueba en contexto limpio con WebGL confirmó Canvas presente y sin overflow en los tres tamaños; capturas `output/playwright/orbit-full-webgl-{390,768,1440}.png`. También se comprobó la distribución del fallback, ya que la sesión anterior conservaba la simulación de WebGL deshabilitado. Cambio de distribución sin modificar lógica 3D ni repetir pruebas unitarias.

### Composición y legibilidad de la órbita
Título compacto y escena comparten un viewport bajo el header. Profundidad mediante opacidad según posición 3D y ocultación de etiquetas cuyos rectángulos proyectados se superponen con otras o con el núcleo. Cálculo sobre referencias/materiales, sin setState por frame. Etiquetas atenuadas no interceptan clics. Cámara ajustada a la proporción del viewport para conservar margen lateral en móvil; núcleo resaltado y ayuda inferior con margen para el botón flotante.

Verificación: build, tres pruebas de experiencia y dos de hangar correctos; diff check correcto. Playwright verificó ambos temas a 390, 768 y 1440 px con límite inferior de introducción exactamente a 900 px en viewport de 900 px, sin overflow. Pausa y reduced motion comprobados, con 15 enlaces conservados. Revisión visual de escritorio/móvil oscuros motivó ajustar cámara móvil y ocultar por completo las etiquetas superpuestas. Capturas finales `output/playwright/orbit-refined-final-{390,1440}.png`, revisión directa de móvil claro final. No se ha medido rendimiento ni verificado cada orientación posible o clic por raycasting; en pantallas de poca altura se permite scroll por la altura mínima del contenido.

### Fondo de órbita #07121c
Fondo fijo #07121c en introducción y panel de órbita, también con tema global claro. Se eliminaron el elemento y los estilos de la elipse decorativa. Textos, etiquetas WebGL y logo blanco mantienen contraste sobre ese fondo. Build y diff check correctos; comprobación Playwright de colores efectivos y ausencia del elemento de elipse en ambos temas. Sin cambios de geometría o navegación.

### Animación ampliada y rubros sin ocultación
Se retiró la regla de colisiones que llevaba la opacidad a cero. Los 15 nombres mantienen opacidad entre 0.6 y 1 según profundidad; el Canvas se sitúa delante del núcleo para evitar que este los tape. Se amplió la proyección acercando la cámara (mínimo 9.5) y ensanchando la distribución en escritorio, compensando la escala de los textos para no deformarlos. Se acortó el título a «Una solución para cada rubro» con tamaño 22–32 px y menor espaciado superior. Se conservan fondo #07121c y ausencia de elipse.

Verificación: build y diff check correctos. Playwright verificó 390/768/1440 px sin overflow y primera sección terminando en 900 px con viewport de 900 px. Altura del h1: 26/26/31 px; área de animación: 569/598/576 px. Capturas `output/playwright/orbit-larger-{390,768,1440}.png`, revisión visual directa de escritorio. La perspectiva puede producir cruces entre nombres durante el giro; ya no se ocultan para evitarlos. No se midieron FPS ni se probaron todas las orientaciones.

### Icono flotante de WhatsApp
Se reemplazó el carácter ◔ por un SVG de WhatsApp blanco de 28 px centrado en botón verde de 54 px. Conserva enlace, etiqueta accesible y apertura segura; añade foco visible y margen de área segura. Build y diff check correctos. Captura prevista del botón en `output/playwright/whatsapp-icon.png`; sin envío de mensajes.

### Beneficios con lectura más ágil
Se reescribió el bloque de seis ventajas con entrada «Menos barreras para trabajar. Más espacio para crecer», introducción breve, iconos SVG locales, etiquetas temáticas y títulos centrados en el beneficio. Cada tarjeta separa explicación principal de precisiones en un segundo nivel de lectura, conservando condiciones de acceso, capacidad y configuración. Se añadió enlace contextual a contacto. Tres columnas en escritorio, dos en tablet y una en móvil; sin interacciones decorativas ni contenido oculto.

Build y diff check correctos. Playwright verificó ambos temas a 390, 768 y 1440 px sin overflow horizontal, seis tarjetas y navegación del CTA a contacto. Capturas `output/playwright/benefits-reading-{light,dark}-{390,768,1440}.png`; revisión visual directa de escritorio oscuro. La captura del elemento alto incluye superposición del header sticky en su borde superior; no se ha realizado auditoría completa de accesibilidad ni medición de conversión. Sin nuevos assets externos, dependencias o pruebas unitarias para este cambio editorial y visual.

### Página de ERP Comercial
Se creó `/soluciones/comercial` con mascota existente, presentación orientada a beneficios, 12 módulos operativos con detalles nativos desplegables, recorrido de cuatro pasos, CRM complementario, arquitectura web, siete variantes de rubro y alcance de implementación. Contenido basado en el adjunto: preserva dependencia de configuración de facturación/PDF/XML/CDR, rentabilidad según costos registrados y alcance contratado de CRM. La gestión comercial y financiera operativa se distingue de la integración automática integral contable pendiente; no se ofrecen declaraciones SIRE/PLE. Catálogo marcado disponible y sitemap actualizado. Reutiliza Header, Footer, Seo, ScheduleDemoButton y SectorMascot; contacto enlazado a portada. Sin nuevas dependencias, assets o cambios de backend.

Verificación: build, tres pruebas de leads, tres de experiencia y dos de hangar correctos; diff check correcto. Playwright verificó ambos temas a 390, 768 y 1440 px sin overflow, un h1 e imagen cargada. Abrió las 12 fichas y cerró una mediante Enter, probó ancla a módulos, reduced motion (animationName none), URL de demo, contacto y navegación desde el menú Soluciones. Capturas `output/playwright/commercial-{light,dark}-{390,768,1440}.png`; revisión visual directa de escritorio oscuro. Consola sin errores, solo aviso React DevTools. No se enviaron formularios ni se probaron operaciones del ERP o servicios tributarios; no se realizó auditoría completa de accesibilidad o rendimiento.

### Página de Distribución y logística
Se implementó `/soluciones/distribucion-logistica` con presentación, mascota local existente, seis áreas logísticas, estados manuales, recorrido de cuatro pasos, módulos complementarios y alcance basado en el adjunto. Se conservan las condiciones de emisión electrónica, aislamiento por empresa y desarrollo de pantallas/portal; GPS, optimización y otras ampliaciones no se presentan como disponibles. Catálogo y sitemap actualizados. Reutiliza Seo, ScheduleDemoButton, SectorMascot, Header y Footer; enlaza al contacto existente. Sin dependencias, assets externos ni cambios de backend.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; `git diff --check` correcto. Playwright recorrió ambos temas a 390, 768 y 1440 px; capturas `output/playwright/logistics-{light,dark}-{390,768,1440}.png`. Se comprobó el ancla de funcionalidades y apertura/cierre del detalle, y se activó reduced motion. Revisión visual directa de la captura móvil clara. Consola inicial sin errores, solo aviso React DevTools. No se enviaron formularios ni mensajes, no se probaron operaciones de backend ni se realizó auditoría completa de accesibilidad o rendimiento. La página usa HTML y CSS sin nueva narrativa WebGL o pinning.

### Página de Droguerías
Se implementó `/soluciones/droguerias` con mascota existente, seis módulos desplegables, cuatro áreas de inspección organoléptica, recorrido operativo, catálogo privado y alcance de implementación. Se reutiliza el diseño responsive de Comercial con acento verde propio, Header, Footer, Seo y ScheduleDemoButton. Se actualizaron catálogo y sitemap. El contenido preserva las limitaciones del adjunto: guardado de inspección por verificar, permisos y precios del portal por implementar, producción sin validar y ausencia de confirmación de alertas/FEFO o circuito completo de aprobación. Sin cambios de backend, dependencias o assets externos.

Verificación: build y seis pruebas (leads y experiencia) correctos; diff check correcto. Playwright verificó ambos temas a 390, 768 y 1440 px sin overflow, un h1 e imagen cargada; abrió siete detalles y cerró uno con Enter, probó el ancla de módulos, presencia de URL de demo, navegación a Distribución y a contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/drugstore-{light,dark}-{390,768,1440}.png`, revisión visual directa de escritorio claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes, no se probaron servicios operativos o sanitarios ni se realizó auditoría completa de accesibilidad o rendimiento. La página utiliza HTML y CSS sin nueva escena WebGL ni pinning.

### Página de Ferreterías
Se implementó `/soluciones/ferreterias` con seis módulos desplegables, secciones de series y kits, recorrido operativo, categorías configurables, catálogo digital y alcance de implementación. Reutiliza diseño responsive Comercial con acento ocre, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. Conserva las precisiones del adjunto sobre precios/volumen, venta por medida, variantes, garantías, validación de kits y producción. El catálogo público requiere una respuesta con datos comerciales autorizados, sin exponer costos. Sin cambios de backend, assets externos o dependencias.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; diff check correcto. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow horizontal, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; verificó ancla de módulos, URL de demo, navegación a Distribución y contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/hardware-{light,dark}-{390,768,1440}.png`; revisión visual directa del móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes; no se probaron operaciones del sistema ni se realizó auditoría completa de accesibilidad o rendimiento. HTML y CSS sin nueva escena WebGL o pinning.

### Página de Odontología
Se implementó `/soluciones/odontologia` con seis módulos desplegables, odontograma y banco de símbolos, recorrido de atención, precisiones sobre ficha clínica y agenda, portal del paciente y alcance. Reutiliza diseño responsive Comercial con acento azul, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. Contenido basado en el adjunto: conserva limitaciones de campos clínicos de 255 caracteres, falta de historial longitudinal, estructura económica del odontograma e interfaz pendiente, planes por sesiones, PDF/firma de recetas, reservas y permisos por clínica/paciente. Sin cambios de backend, assets externos o dependencias.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; diff check correcto. Playwright verificó ambos temas a 390, 768 y 1440 px sin overflow horizontal, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; probó ancla de módulos, URL de demo y navegación a contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/dental-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se probaron datos o flujos clínicos. No se realizó auditoría completa de accesibilidad o rendimiento. Página HTML y CSS sin nueva escena WebGL ni pinning.

### Página de Agroindustria
Se implementó `/soluciones/agroindustria` con seis módulos desplegables, precisión del alcance de lotes y centros, recorrido de abastecimiento a distribución, categorías configurables, coordinación Works, web comercial/portal y ampliaciones agrícolas e industriales. Reutiliza diseño responsive Comercial con acento verde, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. El contenido conserva el alcance comercial y administrativo del adjunto: agricultura, acopio, transformación, trazabilidad entre lotes, calidad y costeo especializado requieren nuevos módulos; los centros son referencias de clasificación. Sin cambios de backend, dependencias o assets externos.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; diff check correcto. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow horizontal, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; verificó ancla de módulos, URL de demo, navegación a Distribución y contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/agroindustry-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se probaron flujos de backend. No se realizó auditoría completa de accesibilidad o rendimiento. Página HTML y CSS sin nueva escena WebGL ni pinning.

### Página de Colegios profesionales
Se implementó `/soluciones/colegios-profesionales` con seis módulos desplegables, reglas de habilitación, recorrido padrón/cuotas/accesos, web y portal, alcance electoral identificado y ampliaciones. Reutiliza diseño responsive Comercial con acento violeta, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. Conserva condiciones del adjunto: revisar respaldo entre instituciones y casos sin cuotas antes de publicar habilitación, integrar sanciones, adaptar constancias y permisos individuales; Academy orientado a capacitación del sistema; elección actual conserva elector/opción y requiere otro diseño para voto secreto. Sin cambios de backend, dependencias o assets externos.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; diff check correcto. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow horizontal, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; verificó ancla de módulos, URL de demo, navegación a Elecciones y contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/associations-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se probaron flujos de backend o reglas institucionales. No se realizó auditoría completa de accesibilidad o rendimiento. Página HTML y CSS sin nueva escena WebGL ni pinning.

### Página de Educación
Se implementó `/soluciones/educacion` con seis módulos desplegables, importación y preparación del año escolar, integración de matrícula, recorrido administrativo, portales y elecciones identificadas. Reutiliza diseño responsive Comercial con acento dorado, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. Conserva condiciones del adjunto: Excel específico, RENIEC tomado del archivo, preparación anual sin promoción por notas, matrícula y cobranza por integrar, Academy orientado a capacitación del sistema, funciones académicas y apoderados por desarrollar, y voto actual identificado. Sin cambios de backend, dependencias o assets externos.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; diff check correcto. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow horizontal, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; verificó ancla de módulos, URL de demo, navegación a Elecciones y contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/education-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se probaron flujos educativos de backend. No se realizó auditoría completa de accesibilidad o rendimiento. Página HTML y CSS sin nueva escena WebGL ni pinning.

### Página de Estudios jurídicos
Se implementó `/soluciones/estudios-juridicos` con seis módulos desplegables, arbitrajes y anexos, recorrido operativo, coordinación Works, web y portal y ampliaciones judiciales. Reutiliza diseño responsive Comercial con acento azul grisáceo, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. Conserva condiciones del adjunto: arbitrajes requieren aislamiento por organización y permisos por expediente; agenda y Works por vincular al caso; fechas de tarea sin cálculo procesal; documentos y honorarios requieren integraciones específicas. Sin cambios de backend, dependencias o assets externos.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; diff check correcto. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow horizontal, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; verificó ancla de módulos, URL de demo y navegación a contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/legal-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se probaron flujos de backend. No se realizó auditoría completa de accesibilidad o rendimiento. Página HTML y CSS sin nueva escena WebGL ni pinning.

### Página de Plantas de producción
Se implementó `/soluciones/planta-de-produccion` con seis módulos desplegables, centros y composiciones comerciales, recorrido administrativo, categorías de materiales, ampliación productiva, web y portal comercial. Reutiliza diseño responsive Comercial con acento cobre, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. Conserva el alcance del adjunto: fabricación pendiente, centros como clasificación, kits comerciales sin combos anidados, ubicación en texto, reservas/MRP y costeo industrial por desarrollar, tareas sin registro automático de consumos. Sin cambios de backend, dependencias o assets externos.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; diff check correcto. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow horizontal, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; verificó ancla de módulos, URL de demo, navegación a Distribución y contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/production-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se probaron operaciones de backend o fabricación. No se realizó auditoría completa de accesibilidad o rendimiento. Página HTML y CSS sin nueva escena WebGL ni pinning.

### Página de Restaurantes
Se implementó `/soluciones/restaurantes` con seis módulos desplegables, alcance de carta QR, recorrido carta/pedido/cobro, cocina y recetas, web y pedidos digitales y ampliaciones. Reutiliza diseño responsive Comercial con acento rosado, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. Conserva condiciones del adjunto: respuesta pública del menú sin costos/datos internos y selección de activos, interfaz y QR por implementar, reservas/comandas/división de cuentas por validar, recetas y delivery por desarrollar. Sin cambios de backend, dependencias o assets externos.

Verificación: `pnpm build`, tres pruebas de leads y tres de experiencia correctos; diff check correcto. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow horizontal, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; verificó ancla de módulos, URL de demo y navegación a contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/restaurant-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se probaron operaciones de restaurante o API de menú. No se realizó auditoría completa de accesibilidad o rendimiento. Página HTML y CSS sin nueva escena WebGL ni pinning.

### Página de Transporte de pasajeros
Se implementó `/soluciones/transporte-pasajeros` respetando la diferencia central del adjunto: la base actual es de carga y distribución; viajes, horarios, asientos, reservas y boletos de pasajeros requieren módulos especializados. Incluye seis áreas de base disponible, desarrollo para pasajeros, etapas, seguimiento, portales y alcance. Reutiliza diseño responsive Comercial con acento turquesa, mascota local, Seo, ScheduleDemoButton, Header y Footer. Catálogo y sitemap actualizados. Conserva precisiones de sobrecarga sin bloqueo confirmado, coordenadas sin GPS, gastos/rentabilidad por vincular y aislamiento por empresa/cliente por revisar. Sin cambios de backend, dependencias o assets externos.

Verificación: build y seis pruebas (leads y experiencia) correctos; diff check correcto. Vite advierte un chunk principal de 503.46 kB minificado (139.09 kB gzip); no se hizo una optimización global de rutas. Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow, un h1 e imagen cargada. Abrió siete detalles y cerró uno con Enter; probó ancla, URL de demo y navegación a Distribución y contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/transport-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se probaron operaciones de backend. No se realizó auditoría completa de accesibilidad o rendimiento. HTML y CSS sin nueva escena WebGL ni pinning.

### Actualización de Cocheras según nuevo alcance parcial
Se reescribió `/soluciones/cocheras` según el nuevo adjunto, que reemplaza el alcance de la presentación anterior: placa, servicios, espacios, ventas y caja son la base; estadías, tickets y cálculo de tarifas requieren desarrollo. Se retiraron afirmaciones de tolerancia de diez minutos, redondeo automático, salidas sin cobro y ocupación en tiempo real. Se conservan ancla de funcionalidades, mascota, componentes compartidos, enlaces de demo/contacto y diseño responsive. Incluye módulos, primera etapa a desarrollar, plazas, abonos, permisos por establecimiento, web y ampliaciones. Descripción del catálogo y SEO actualizados. Sin backend, dependencias ni assets externos.

Verificación: build y seis pruebas (leads y experiencia) correctos; diff check correcto. Vite conserva aviso por chunk principal de 505.16 kB minificado (139.31 kB gzip). Playwright comprobó ambos temas a 390, 768 y 1440 px sin overflow, un h1 e imagen cargada; apertura y cierre con Enter del detalle, ancla, URL de demo y contacto. Se activó reduced motion y recorrió la página hacia abajo y arriba. Capturas `output/playwright/parking-scope-{light,dark}-{390,768,1440}.png`; revisión visual directa de móvil claro. Consola inicial sin errores, solo React DevTools. No se enviaron formularios ni mensajes ni se verificaron operaciones de parking en backend o producción. No se realizó auditoría completa de accesibilidad o rendimiento. Esta sección documenta el contenido vigente y reemplaza las afirmaciones anteriores sobre el alcance de la página de cocheras.

### Tiempos de permanencia en Cocheras
Se añadió nuevamente una sección de tiempos: hora de ingreso, permanencia, tolerancia y tiempo cobrable, con ejemplo de 75 minutos menos 10 de tolerancia y redondeo a 2 horas. El contenido lo presenta como propuesta de regla por implementar y validar, conforme al último adjunto; incluye importe según tarifa por hora, servicios fijos separados y condiciones de salida sin cobro por acordar. Reutiliza estilos responsive existentes. Build y diff check correctos; no se repitió la validación visual para esta adición editorial ni se verificó un motor de tarifas en backend.

### SEO global — 1 de noviembre de 2026

Se conservó y completó el trabajo SEO que ya existía en el workspace. Las 16 páginas públicas tienen títulos y descripciones únicos en `src/data/seo.json`, canonical HTTPS con www, etiquetas Open Graph y Twitter, y JSON-LD. La misma configuración alimenta el HTML prerenderizado y las actualizaciones al navegar con React Router. Se incorporaron `CollectionPage` para el catálogo y `Service` para cada solución publicada, relacionados con la organización y su página; breadcrumbs usan el nombre del sector. No se agregaron reseñas, precios ni certificaciones. La imagen social local conserva sus dimensiones reales (620 × 292).

`pnpm build` produce contenido HTML por ruta, sitemap de las 16 URL canónicas, la solución pendiente de encomiendas con noindex y `404.html` con noindex. El cliente hidrata ese HTML. Se corrigió la vista previa de Vite para servir cada ruta sin barra final desde su HTML correspondiente y devolver HTTP 404 con contenido propio para rutas desconocidas; el fallback SPA anterior entregaba el inicio y causaba un error de hidratación. Hay configuraciones de Apache y ejemplo Nginx para publicar los archivos generados; no se modificó ningún servidor externo.

Verificación: build de producción correcto; 4 pruebas SEO, 3 de leads y 3 de experiencia correctas; `git diff --check` correcto. Playwright recorrió las 16 páginas y comprobó 48 combinaciones a 390, 768 y 1440 px con reduced motion: un h1, canonical correcto y ningún overflow horizontal; sin errores de ejecución en ese recorrido. Se verificó navegación interna desde la solución pendiente hacia el catálogo y Comercial, recuperación de canonical y cambio de título. Capturas `output/playwright/seo-desktop.png` y `seo-mobile.png`, ambas inspeccionadas visualmente. El prerenderizado también se comprobó con las pruebas sobre el HTML generado, incluyendo referencias a assets existentes. También se abrió Comercial con JavaScript desactivado (un h1 y título esperado) y se confirmó HTTP 404 para una URL inexistente. No se enviaron leads reales.

Limitaciones: continúa el aviso de Vite por el bundle principal de unos 515 kB sin comprimir (142 kB gzip); no se midieron Core Web Vitals, Lighthouse ni posicionamiento. La verificación responsive se ejecutó en tema claro y reduced motion; no constituye una auditoría completa de accesibilidad ni de animaciones. Es necesario publicar `dist/` con la configuración del servidor correspondiente y verificar en producción redirects, respuestas HTTP y sitemap. No se desplegó ni se envió el sitemap a Search Console. Criterio técnico consultado: [Google Search Central, SEO de JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

### Política de privacidad y términos — 1 de noviembre de 2026

Se añadieron `/politica-de-privacidad` y `/terminos-y-condiciones`, con estructura HTML, índice de anclas y estilos aislados, reutilizando Header, Footer y Seo. Identifican a ATIC Perú S. R. L., RUC 20568216190, Psje. Valladolid N.° 154, Huancayo, Perú, y admin@atic.pe, datos confirmados por el usuario. Incluyen tratamiento de consultas, formulario comercial de ATIC, preferencia de tema en almacenamiento local, canal WhatsApp y eventual uso de Business Platform, derechos sobre datos y pasos de eliminación en `#eliminacion-de-datos`. Las condiciones distinguen el uso del sitio de los acuerdos de implementación y contratación. No se inventaron precios, plazos de conservación numéricos ni certificaciones de seguridad.

Ambas páginas están enlazadas desde el footer; el formulario incorpora un enlace y aviso de finalidad sin cambiar el envío de leads. Se añadieron metadatos y sitemap para 18 páginas públicas. Los breadcrumbs de las páginas legales enlazan directamente con Inicio, sin pasar por Soluciones. El build prerenderiza ambas páginas.

Verificación: `pnpm build`, 4 pruebas SEO, 3 de leads, 3 de experiencia y `git diff --check` correctos. Playwright verificó las dos páginas en temas claro y oscuro a 390, 768 y 1440 px (12 combinaciones): un h1, canonical esperado, datos de responsable visibles, ningún overflow horizontal y sin errores de ejecución. Probó navegación interna entre documentos, actualización del título, activación con Enter del ancla de eliminación (sección situada bajo el header, aproximadamente 112 px desde el borde superior) y enlace mailto a admin@atic.pe. Capturas `output/playwright/legal-{politica-de-privacidad,terminos-y-condiciones}-{light,dark}-{390,768,1440}.png`; inspección visual de privacidad móvil clara y términos desktop oscuro. No se enviaron formularios ni correos ni mensajes reales. No se probaron procedimientos operativos de supresión en backend ni la aprobación por Meta; las páginas no configuran la API de WhatsApp. Persiste el aviso de bundle principal superior a 500 kB; no se hizo una auditoría jurídica, de accesibilidad ni de rendimiento. No se desplegó: las URL públicas requieren publicar `dist/`.

Referencias de contenido: [Autoridad Nacional de Protección de Datos Personales](https://www.gob.pe/anpd), [derechos ARCO](https://www.gob.pe/institucion/anpd/tema/derechos-arco), [recursos legales de WhatsApp](https://www.whatsapp.com/legal/).

### Pestañas de Suffrage — 1 de noviembre de 2026

Se añadieron Características, Precios, Cómo funciona e Interfaces después de los beneficios en `/soluciones/elecciones`. Características conserva todas las secciones existentes; hero y CTA final son compartidos. Precios presenta ejemplos explícitos de S/ 490, S/ 990 y alcance institucional a cotizar, sin tratarlos como tarifas vigentes ni añadir ofertas a los datos estructurados. Interfaces reserva tres espacios para futuras capturas; no se fabricaron imágenes del sistema. Cómo funciona carga de forma diferida la narrativa general existente de SAYRI y lo explica en la introducción, pendiente de un recorrido específico de Suffrage. El enlace del hero vuelve a activar Características antes de ir a su ancla.

Las pestañas usan tablist/tab/tabpanel, selección y foco separados, flechas y Home/End para mover el foco, Enter/Espacio para activar y foco visible. Los paneles estáticos conservan HTML prerenderizado; la escena solo se monta en la pestaña activa. Se cambió la limpieza de la timeline a useLayoutEffect para revertir el pin de GSAP antes de que React retire el nodo: en la prueba inicial, el desmontaje con useEffect producía removeChild/NotFoundError. Tras la corrección se verificaron dos ciclos de montaje, avance a capítulo 2, reversión a 0 y cambio a Precios sin canvas ni pin-spacer restantes y sin errores de ejecución. Se conserva la geometría, calidad y liberación de recursos de la experiencia existente.

Verificación: `pnpm build`, 3 pruebas de leads, 3 de experiencia, 4 de SEO y `git diff --check` correctos. Playwright comprobó 24 combinaciones (4 pestañas, 390/768/1440 px, ambos temas) con reduced motion: solo un panel visible, ningún overflow y sin canvas; navegación por teclado y regreso al ancla del hero correctos. Probó la animación real en desktop, resize a 768 y vuelta a 1440, scroll reversible y limpieza al cambiar de pestaña; sin errores tras la corrección, con avisos de THREE.Clock y pérdida de contexto al liberar WebGL. Sin WebGL, comprobó los 8 capítulos HTML y ningún canvas. Capturas en `output/playwright/elections-tabs-*`; inspección visual directa de Precios desktop e Interfaces móvil. No se enviaron formularios ni mensajes. No se hizo auditoría completa de accesibilidad ni medición de rendimiento; continúa el aviso de bundle principal superior a 500 kB. No se desplegó.

Ajuste posterior: se retiró de Elecciones la franja de Organización, Eficiencia, Control y Trazabilidad y sus estilos exclusivos. Las pestañas quedan después del hero. `pnpm build` y `git diff --check` correctos; no se repitió la revisión visual para esta eliminación.

### Pestañas en todos los rubros — 1 de noviembre de 2026

Se generalizó la navegación de Elecciones en `src/components/solutions/SolutionTabs.tsx` y su CSS aislado. Las 15 páginas de rubros bajo `/soluciones/` usan Características, Precios, Cómo funciona e Interfaces; el catálogo `/soluciones` conserva su función de listado. Se retiraron las franjas commercial-value-strip, logistics-benefits y parking-principles y sus estilos. Las 14 páginas publicadas mantienen todas sus secciones originales, ahora dentro de Características, y su CTA final fuera de las pestañas. Encomiendas conserva su estado Próximamente y noindex, con la misma estructura de pestañas.

El componente adapta el nombre al rubro, preserva los ejemplos electorales y muestra para los demás ejemplos mensuales de S/ 149, S/ 299 y alcance a cotizar, expresamente ilustrativos. Interfaces reserva espacios para capturas futuras. Cómo funciona reutiliza la narrativa general existente, cargada solo al activarla; cada introducción aclara que el recorrido específico del rubro está pendiente. Los colores de navegación heredan el acento del rubro. Se aislaron los colores de los textos de la experiencia para evitar que los estilos editoriales de Comercial oscurecieran su texto en el fondo de la escena.

Los enlaces de módulos del hero y las URL con hash activan Características y desplazan a la sección conservando sus IDs. El manejador también funciona si se vuelve a pulsar el mismo enlace después de cambiar a otra pestaña. Se conserva navegación manual de pestañas por teclado y limpieza de escena/pin en desmontaje.

Verificación: `pnpm build`, 3 pruebas de leads, 3 de experiencia, 4 de SEO y `git diff --check` correctos. Se comparó con HEAD el número de secciones de las 14 páginas publicadas: todas se conservan. Playwright recorrió 360 combinaciones (15 rubros × 4 pestañas × 3 tamaños: 390/768/1440 × 2 temas) con reduced motion: cuatro opciones, un panel visible, un h1, ningún overflow horizontal ni canvas, sin errores de ejecución. Comprobó los enlaces de módulos de las 14 páginas publicadas desde otra pestaña y repitiendo el mismo hash; llegó aproximadamente a 95 px del borde superior. Se verificó End + Enter para activar Interfaces.

La animación real se probó en Comercial, Distribución y Cocheras: avance a capítulo 2 y retorno a 0, cambio a Interfaces sin canvas ni pin-spacer residuales, reactivación y navegación al inicio sin escena ni pin restantes; sin errores de ejecución. Se comprobó fallback sin WebGL en Comercial (8 capítulos HTML, ningún canvas). Tras el ajuste final del color, se verificó el texto de capítulo en rgb(110, 200, 255). Capturas `output/playwright/solution-motion-*.png` y `rubros-tabs-*.png`; inspección directa de narrativa Comercial, precios Comercial desktop claro y Cocheras móvil oscuro. La comprobación de los dos temas en la matriz utilizó el atributo data-theme. No se enviaron formularios ni mensajes reales. No se realizó una auditoría completa de accesibilidad o rendimiento ni se repitió la animación real en los 15 rubros; continúa el aviso de bundle principal de más de 500 kB. No se desplegó.


### Interfaces de odontología — 7 de noviembre de 2026

Se copiaron los 15 PNG locales de ATIC a `public/assets/img/odontologia/`, conservando nombres. La pestaña Interfaces muestra 13 capturas en el orden de la página original, sin repetir el dashboard; los dos QR se conservan como archivos. Galería de dos columnas en escritorio y una hasta 900 px, carga diferida, textos alternativos y enlaces a originales en pestaña nueva.

Validación: `pnpm build`, pruebas de leads y experience correctas; 13 imágenes responden HTTP 200. Capturas inspeccionadas a 1440, 768 y 390 px en `output/playwright/dental-interfaces-*.png`; sin overflow horizontal a 390 px. No se repitieron pruebas de formularios ni narrativa animada; cambio limitado a la galería. Continúa el aviso de bundle superior a 500 kB.


### Visor modal de interfaces — 7 de noviembre de 2026

La galería dental abre un dialog nativo con captura, resumen y explicación individual para las 13 pantallas. Incluye navegación circular con botones y flechas, contador, cierre con Escape, botón o fondo, bloqueo del scroll exterior y devolución del foco al disparador. Diseño lateral en escritorio y apilado en móvil, compatible con ambos temas.

Verificado con Playwright: apertura, siguiente, flecha izquierda, Escape, retorno del foco y restauración del scroll. Capturas a 390, 768 y 1440 px, sin overflow interno horizontal; inspección visual en escritorio y móvil, incluido tema oscuro. Build y las seis pruebas existentes correctos. No se repitieron formulario ni experiencia 3D.


### Captura ampliada en modal — 7 de noviembre de 2026

Visor de hasta 1920 px, imagen a todo el ancho sin límite de altura artificial, título y explicación debajo. Cabecera y controles sticky dentro del modal desplazable. Build correcto; Playwright verificó contenido debajo de imagen, ausencia de overflow horizontal y cierre con Escape a 1440, 768 y 390 px. Capturas `output/playwright/dental-stacked-*.png`. Cambio de CSS; no se repitieron pruebas de formularios ni narrativa.


### Rubros en la órbita 3D — 7 de noviembre de 2026

La escena ya recibía los 15 rubros del catálogo. Se ajustó el encuadre para incluir los planos de texto y se agregó separación de etiquetas en coordenadas proyectadas, con espacio reservado para el logo central. Se mantienen las posiciones esféricas, profundidad, giro y navegación, sin setState por frame.

Verificación: cálculo geométrico de los 15 planos cada 5 grados durante 360 grados en tres proporciones; build y seis pruebas existentes correctos. Playwright a 1440, 768 y 390 px, pausa/reactivación y reduced motion con Canvas desmontado y los 15 enlaces HTML disponibles. Capturas `output/playwright/solutions-final-*.png`. El servidor 5173 presentaba 504 de dependencias optimizadas obsoletas; después de recargar su configuración cargó la escena sin errores de consola (persiste advertencia THREE.Clock). No se hizo auditoría de rendimiento ni se validaron clics en todos los planos 3D.


### Continuidad del movimiento orbital — 7 de noviembre de 2026

Las correcciones de separación ahora interpolan posiciones proyectadas con amortiguación exponencial dependiente del tiempo, conservando el estado entre frames. Giro reducido de 0.16 a 0.10 rad/s con aceleración y frenado gradual al pasar el puntero. Opacidad suavizada con mínimo de 0.72 y planos sin prueba de profundidad para evitar ocultaciones entre etiquetas transparentes.

Build y tres pruebas de experience correctos. Playwright en 5173: secuencia de tres capturas separadas por 1.5 s, móvil 390 px, pausa/reanudación y desmontaje con reduced motion; sin errores de consola, persisten advertencias de Three/controlador WebGL. Artefactos `output/playwright/solutions-smooth-*.png`. No se midieron FPS ni se realizó captura de una vuelta orbital completa.


### Órbitas circulares planas — 7 de noviembre de 2026

Se sustituyó la nube esférica por tres órbitas circulares concéntricas sin inclinación. Los 15 rubros mantienen radio, fase relativa y opacidad constantes; todos giran a 0.06 rad/s. Cámara ortográfica frontal, texto horizontal y anillos discretos. Se eliminaron TrackballControls, correcciones por colisión y cambios de profundidad. Pausar conserva el ángulo para continuar desde el mismo punto.

Build, tres pruebas de experience y dos pruebas nuevas `node tests/sector-orbit.test.mjs` correctos. Estas últimas verifican radio en una vuelta completa, cierre del recorrido, continuidad y separación mayor que la diagonal de los planos para los 15 rubros. Playwright a 1440, 768 y 390 px, pausa/reanudación, fallback reduced motion con los 15 enlaces; sin errores de consola, persisten advertencias de Three/WebGL. Capturas `output/playwright/solutions-circular-final-*.png`. No se midieron FPS ni se capturó una vuelta completa en navegador.


### Información e interfaces de Ferreterías — 7 de noviembre de 2026

Se incorporó el contenido comercial útil de la página local de ATIC: retos de mostrador, inventario, caja y abastecimiento; análisis de ventas y utilidad por producto, marca, vendedor y sede; etapas de diagnóstico, migración, capacitación y acompañamiento; seis preguntas frecuentes. Se conservaron el catálogo, presentaciones, series, kits, ancla de módulos y CTA de demo. Se actualizó el resumen del catálogo y el SEO de la ruta.

Los 12 JPEG originales se copiaron a `public/assets/img/ferreteria/` con nombres `1.jpeg` a `12.jpeg`, en orden numérico y con hashes SHA-256 idénticos. Cada pantalla tiene resumen y explicación específica. `InterfaceGallery` comparte con Odontología el modal de imagen completa y descripción inferior, navegación circular, teclado, cierre, foco y bloqueo del scroll. Al cambiar de captura el modal vuelve al inicio.

Verificado: build completo con prerender y ocho pruebas existentes (leads, experience y órbita) correctos. Playwright recorrió y decodificó las 12 capturas en orden, comprobó navegación circular y con flechas, Escape, foco restaurado, scroll liberado y FAQ. Capturas a 1440, 768 y 390 px, sin overflow horizontal; inspección visual del modal en escritorio y móvil y de contenido oscuro. Se verificó también la galería de 13 capturas de Odontología tras extraer el componente común. No se enviaron leads, no se repitió la experiencia 3D ni se midió rendimiento; continúa el aviso de bundle principal superior a 500 kB. Artefactos `output/playwright/hardware-*.png`.


### Planes Básico y A Medida — 7 de noviembre de 2026

Se reemplazaron los tres planes ilustrativos por dos planes compartidos en las 15 soluciones: Básico a S/ 30 mensuales y A Medida sin importe fijo. `src/data/pricing.ts` centraliza el importe, cuatro módulos básicos específicos por rubro y los factores de cotización: dominio propio, facturación electrónica, sucursales adicionales y empresas con distintos RUC. Básico se presenta para una empresa con un RUC y una sede; las ampliaciones se cotizan. Se conserva el flujo existente de demo y se detallan configuración, migración, capacitación, soporte e impuestos en la propuesta.

Validación: build con prerender y ocho pruebas existentes correctos. Playwright recorrió las 15 rutas y comprobó dos tarjetas, importe mensual, módulos, cuatro factores y dos CTA; capturas a 1440, 768 y 390 px, sin overflow horizontal, y revisión visual clara/oscura. Artefactos `output/playwright/pricing-*.png`. No se enviaron formularios, no se implementó cobro ni calculadora de adicionales.


### Lectura de la tarjeta A Medida — 7 de noviembre de 2026

Se redujeron los textos y se separaron los cuatro factores en bloques con fondo y borde, en dos columnas donde hay espacio y una en móvil o tarjetas estrechas. Cotización personalizada pasa a ser una etiqueta secundaria; el cierre agrupa las necesidades adicionales y el CTA. Se conserva S/ 30 mensuales en Básico. Ajuste compartido por todos los rubros.

Build correcto. Playwright en Elecciones: cuatro factores, precio conservado y ausencia de overflow a 1440, 768 y 390 px; capturas del componente en temas oscuro y claro usando la preferencia guardada. Artefactos `output/playwright/custom-plan-readable-*.png`. No se repitió la matriz de 15 rutas ni las pruebas de servicios, ya que el cambio es de presentación y texto.


### Migración, personalizaciones e IGV — 7 de noviembre de 2026

A Medida incorpora dos bloques adicionales: migración de datos y funcionalidades personalizadas con costo adicional. El cierre menciona integraciones, automatizaciones, capacitación adicional y soporte especial, y distingue posibles cargos de implementación y mensuales. Básico muestra S/ 30 por mes + IGV; la nota compartida especifica que todos los precios y cotizaciones son más IGV.

Build correcto y Playwright en Ferreterías: seis factores, etiqueta de IGV y ausencia de overflow a 1440, 768 y 390 px. Inspección de la tarjeta en escritorio y captura del Básico; artefactos `output/playwright/pricing-extras-*.png` y `pricing-basic-igv.png`. No se repitieron pruebas de servicios ni la matriz de 15 rutas por ser un cambio de texto y presentación en el componente compartido.

### Soluciones en celular — 20 de noviembre de 2026

Las páginas de soluciones muestran el retrato de la mascota antes del texto hasta 650px mediante orden visual CSS; el orden semántico del documento se conserva. Build correcto. Playwright sobre el build local: 14 soluciones a 390, 768 y 1440px (42 comprobaciones), sin overflow horizontal y con el orden CSS esperado. Captura móvil: `output/playwright/solution-mascot-mobile.png`. No se desplegó este ajuste.

### Navegación entre rubros — 7 de diciembre de 2026

Se añadieron enlaces al rubro anterior y siguiente antes del hero en todas las soluciones, incluidas las pendientes. Muestran el nombre del destino y recorren circularmente el orden de `solutions`. En móvil aparecen antes de la mascota. Se aislaron de los estilos globales del menú móvil.

Build y pruebas de leads y experiencia correctos. Playwright: navegación de ida y vuelta entre Estudios jurídicos y Transporte de pasajeros a 390, 768 y 1440 px. Capturas en `output/playwright/sector-navigation-*.png`; la captura se tomó sin esperar la decodificación de la mascota. Sin errores de consola observados. No se repitieron las pruebas de formulario simulado, WebGL ni la matriz completa de rutas porque el cambio es navegación HTML. No se desplegó.

### Flechas laterales entre rubros — 7 de diciembre de 2026

Se sustituyó el bloque superior por dos flechas fijas y discretas en los bordes laterales, sin ocupar espacio en el hero. En pantallas de hasta 1300 px se ajustan a una franja de 24 × 48 px; en escritorio miden 44 × 56 px. Los destinos tienen etiquetas accesibles y se muestran al pasar el cursor o enfocar en escritorio/tablet.

Build correcto. Playwright comprobó ida y vuelta y navegación después de desplazar la página a 390, 768 y 1440 px, sin overflow horizontal ni errores de consola observados. Se revisaron las tres capturas `output/playwright/sector-side-arrows-*.png`; se estrecharon después los controles de tablet para evitar que invadan el texto. Las capturas no esperaron la decodificación de la mascota. No se repitió la matriz completa de rutas ni el formulario, WebGL o pruebas de servicios para este ajuste de presentación. Sin despliegue.

### Deslizamiento móvil entre rubros — 7 de diciembre de 2026

En anchos de hasta 650 px, el retrato del hero acepta un gesto horizontal con dedo o arrastre de mouse: izquierda abre el siguiente rubro y derecha el anterior. Se requiere al menos 60 px y predominio horizontal de 1,5 veces el vertical. Los movimientos con intención vertical, cancelados, multitáctiles o breves no navegan. Se conserva `pan-y pinch-zoom`, las flechas accesibles y los enlaces existentes. Los listeners se retiran al desmontar o cambiar de rubro.

Build, pruebas de leads y experiencia correctos. Playwright CLI: arrastre de mouse hacia ambos lados y rechazo de arrastre breve/vertical; emulación táctil Chromium mediante CDP con navegación hacia ambos lados, rechazo de gesto breve/cancelado y desplazamiento vertical nativo de 233 px sin navegar. Capturas revisadas y sin overflow a 390, 768 y 1440 px: `output/playwright/sector-swipe-*.png`. Sin errores de consola observados. No se probó en un dispositivo físico, Safari, ni la matriz completa de rubros. No se repitió el formulario con API simulada ni WebGL para este cambio de navegación HTML. Sin despliegue.

### Seguimiento visual del arrastre — 7 de diciembre de 2026

La mascota y su tarjeta siguen el desplazamiento horizontal del puntero en móvil, con actualizaciones directas de `transform` sin setState por frame. Al soltar, sale en la dirección del gesto en 180 ms si alcanza el umbral; un gesto corto o cancelado retorna en 220 ms. La superficie recorta el desplazamiento para evitar overflow y mantiene el scroll vertical nativo. Las animaciones se cancelan y limpian al desmontar o cambiar el tamaño compatible. Con movimiento reducido se omiten las transiciones de salida/retorno.

Build y pruebas de leads/experiencia correctos. Playwright CLI: seguimiento de -100 px con mouse y toque simulado, +180 px en sentido inverso, navegación Comercial/Distribución en ambos sentidos, retorno de arrastre de -30 px sin navegación, retorno ante touchCancel, scroll vertical nativo de 193 px y retorno con reduced motion. Revisadas capturas de arrastre `output/playwright/sector-live-touch-390.png` y reposo `sector-drag-rest-{390,768,1440}.png`; sin overflow a esas resoluciones ni errores de consola observados. No se probó dispositivo físico, Safari ni todos los rubros. Sin cambios al formulario o WebGL y sin despliegue.

### Identidad del ecosistema y revisión SEO — 7 de diciembre de 2026

SAYRI se presenta como un ecosistema tecnológico que administra microprocesos. Se actualizaron portada (h1 y definición visible), catálogo, solución Comercial, footer, explicación de arquitectura, FAQ y las menciones de identidad de las páginas legales. Se eliminaron las referencias a ERP del código público y se alinearon títulos, descripciones, Open Graph, Twitter y descripción de WebSite en JSON-LD. Se conservan rutas, anclas, metadatos específicos por rubro, sitemap de 18 páginas, breadcrumbs y enlaces HTML desde portada/catálogo/footer. No se añadieron directivas para ocultar páginas legales ni schema con promesas de sitelinks.

Revisión HTTP de producción con curl: portada 200, Comercial 302 hacia su variante con barra y luego 200 con HTML y canonical propios; robots permite rastreo y anuncia sitemap con 18 URL. Portada y Comercial aún entregan la identidad anterior. Esto no prueba qué URL indexó Google; no hubo acceso a Search Console. La inconsistencia barra/302/canonical requiere revisión de hosting, sin atribuirle la selección de resultados ni modificar CloudFront. README documenta el procedimiento de verificación, envío de sitemap, inspección y solicitud de indexación, con referencias a Google Search Central.

Build y 13 pruebas correctos (5 SEO, 3 leads, 3 experiencia, 2 hangar). Se añadió regresión para identidad y enlaces a todos los rubros en el HTML inicial. Se corrigió la prueba de assets para decodificar rutas con espacios; la prueba de noindex comprueba la descripción de WebPage/meta sin confundirla con la definición global del sitio en WebSite.

Playwright sobre preview del build: portada, catálogo y Comercial a 390/768/1440 px (9 combinaciones), un h1, títulos esperados y sin overflow. FAQ de identidad visible y navegación footer→Comercial con actualización del título correctas. Capturas `output/playwright/seo-ecosystem-*.png`; revisión directa de portada en tres tamaños y catálogo/Comercial móvil. Algunas capturas se tomaron antes de cargar las imágenes. El primer intento contra dev dio 504 Outdated Optimize Dep por caché de dependencias; la comprobación se completó sobre preview (4173), sin esos errores observados. No se midieron rankings, Core Web Vitals, indexación ni sitelinks, no se probaron todos los dispositivos/temas y no se enviaron leads reales. Sin despliegue ni cambios en Search Console o sayri.atic.pe.

### Favicon legible en buscadores — 7 de diciembre de 2026

Se amplió el símbolo geométrico dentro del favicon y se reforzaron los trazos y el contraste azul/naranja sobre fondo oscuro. Se conservan los dos triángulos y el punto central. Se actualizó `public/favicon.svg` y se añadieron `favicon-96.png`, `favicon.ico` (16/32/48 px) y `apple-touch-icon.png` (180 px), enlazados desde la plantilla común de todas las páginas. Los raster se exportaron localmente desde la geometría vectorial con supersampling, sin descargar assets o añadir dependencias.

Build y cinco pruebas SEO correctos; las pruebas comprueban que los cuatro formatos existen en dist y se enlazan en la portada. Revisión visual directa a 16/24/32/48/96 px en fondos claro/oscuro: `output/playwright/favicon-sizes.png`. Playwright confirmó la carga del PNG de 96 × 96 px en el servidor local; los primeros intentos de apertura del SVG dieron timeout y un intento sin red disponible falló al consultar npm. No se comprobó el resultado real en Google ni todos los navegadores. Sin despliegue; la actualización en búsquedas depende de un nuevo rastreo de la portada. Referencia: https://developers.google.com/search/docs/appearance/favicon-in-search

### Vista previa social por rubro — 8 de diciembre de 2026

Cada una de las 14 soluciones con mascota usa su propio PNG público en `/social/<rubro>.png`, exportado localmente desde el render vigente `poses-v2` a 620 × 620 px sobre blanco, sin nuevas dependencias. Open Graph (incluido secure_url, dimensiones y texto alternativo) y Twitter comparten la selección por ruta tanto en el HTML prerenderizado como en navegación React. Portada y catálogo conservan el logo general.

`pnpm build` correcto y pruebas SEO, leads y experiencia correctas. La regresión SEO verifica las URL específicas en el HTML inicial de todos los rubros, existencia, formato y dimensiones de sus imágenes. Revisión visual directa del PNG de Ferreterías: mascota completa y sin recortes. No se ejecutó Playwright en este cambio de metadatos ni se verificó la vista previa real en WhatsApp. Sin despliegue; pendiente publicar el build para comprobar el resultado en producción.

### Continuidad al deslizar entre rubros — 8 de diciembre de 2026

Analizado el video proporcionado: la mascota salía del encuadre antes del cambio de rubro. El callback de finalización cancelaba la animación y borraba el transform antes de navegar, permitiendo que la mascota anterior reapareciera centrada. Ahora se conserva el último fotograma hasta que React reemplaza la ruta; el montaje y la limpieza visual usan useLayoutEffect para evitar un pintado intermedio. La siguiente mascota entra desde el lado opuesto al de salida (220 ms); se precargan y decodifican las dos imágenes vecinas. Reduced motion omite la entrada animada y conserva el cambio inmediato. Se mantienen el umbral del gesto, el retorno de deslizamientos cortos y el scroll nativo.

Verificación: `pnpm build` y 12 pruebas (6 SEO, 3 leads y 3 experiencia) correctos. Playwright CLI sobre preview: Cocheras → Comercial, retorno a Cocheras, arrastre corto de 25 px sin navegación y navegación con reduced motion; eventos táctiles de Chromium mediante CDP para Comercial → Distribución. Muestreo por requestAnimationFrame de la transición: últimos fotogramas de Cocheras entre -368 y -382 px y opacidad decreciente hasta 0, sin retorno al centro; Comercial inicia la entrada desde +382 px. Sin overflow a 390/768/1440 px. Capturas `output/playwright/swipe-fix-{390,768,1440}.png` y `swipe-fix-touch-390.png`; revisión visual directa de Distribución móvil. No se probó un teléfono físico, Safari, todos los rubros ni conexiones lentas; la precarga no garantiza imágenes disponibles bajo cualquier red. Sin despliegue.

### Versión y fecha visibles — 8 de diciembre de 2026

El footer compartido muestra «Versión 1.0.0» (valor actual de package.json) y «Última actualización: 8 de diciembre de 2026», con elemento time semántico. `src/config/release.ts` centraliza la fecha de la publicación, que debe actualizarse al preparar una nueva entrega; no cambia con cada visita ni afirma una fecha de despliegue automática. La línea permite salto entre versión y fecha en pantallas pequeñas.

Build y seis pruebas SEO correctos. Playwright CLI sobre Comercial a 390/768/1440 px confirmó el texto visible en el footer y ausencia de overflow horizontal. Capturas `output/playwright/footer-release-{390,768,1440}.png`. Sin despliegue.

Ajuste del footer: se reemplazó el copyright por «Versión 1.0.0 | Última actualización: 8 de diciembre de 2026» en su misma posición y se eliminó la línea duplicada inferior. Color mediante la variable de marca `--orange`. Build correcto; Playwright confirmó texto, ausencia del copyright, color naranja calculado y ausencia de overflow a 390/768/1440 px. Capturas `output/playwright/footer-release-orange-{390,768,1440}.png`. Sin despliegue.

### Carrusel de mascotas durante el gesto — 8 de diciembre de 2026

Se reemplazó la salida seguida de entrada por tres vistas decorativas (actual y dos vecinas). Mientras se arrastra, las mascotas se trasladan juntas según la distancia del puntero, con sus propios renders, colores, emblemas y etiquetas. Al soltar se completa el desplazamiento restante o se vuelve al origen; el cambio de ruta ocurre con la siguiente mascota ya centrada, sin fade ni segunda entrada. Las vistas vecinas se eliminan al desmontar. Las dimensiones se miden al iniciar el gesto o al cambiar el viewport, sin medición de layout ni setState por frame. Se unifican altura y posición de la etiqueta en móvil y se elimina la flotación/fade en esta superficie para estabilizar el reemplazo. Reduced motion conserva seguimiento directo del dedo y resolución inmediata al soltar. Resize y cambio de preferencias cancelan el gesto.

La navegación entre rubros usa las 14 soluciones con mascota. Encomiendas, sin página completa ni mascota, sigue accesible desde el catálogo y conserva su ruta, pero se omite en las flechas y el gesto del carrusel para evitar una vista vecina incorrecta.

Build y 12 pruebas (SEO, leads, experiencia) correctos. Playwright CLI sobre preview: captura y comprobación de Odontología y Agroindustria visibles simultáneamente a mitad del arrastre; avance y retroceso, retorno de un gesto de 25 px, cancelación por resize, reduced motion y cancelación táctil. Eventos táctiles CDP verificaron Odontología → Agroindustria y scroll vertical nativo superior a 50 px sin cambio de ruta. Sin overflow a 390/768/1440 px, un h1 por página. Un recorrido posterior de las 14 soluciones confirmó para cada gesto la entrada visible de la vecina antes de soltar, destino igual al enlace siguiente, dos vistas auxiliares tras navegar y vuelta final a Cocheras. El primer intento de prueba de vuelta usaba por error Transporte → Elecciones; Transporte precede a Producción, por lo que se corrigió la prueba para recorrer el catálogo real completo. Consola sin errores ni advertencias observados.

Artefactos: `output/playwright/swipe-carousel-mid-390.png` (revisión visual directa de las dos mascotas), `swipe-carousel-reverse-390.png`, `swipe-carousel-{390,768,1440}.png`, `swipe-carousel-final-mid-390.png` y `swipe-carousel-final-390.png`. No se probó teléfono físico, Safari ni red lenta; la precarga no garantiza disponibilidad inmediata bajo cualquier red. No se ejecutaron nuevas pruebas de formulario o WebGL en navegador. Sin despliegue.
