# IrrigaStudio — Fundamentos del Riego (AG4023)

**App en vivo (GitHub Pages · PWA Offline-First):**
https://jairvivashuaman30-art.github.io/irriga-studio/

**IrrigaStudio** es una aplicación web progresiva (PWA, 100% frontend, offline-first y en español) diseñada para el repaso activo del curso universitario de **Fundamentos del Riego (AG4023 — UNALM)** y como herramienta práctica de cálculo y diagnóstico agronómico en campo.

---

## Módulos y Capacidades (v1.0)

- **Ruta de Estudio Estructurada (30 lecciones · Módulo 0 y Unidades I–IV):** teoría depurada con fórmulas KaTeX, umbrales agronómicos con semáforo, ejemplos paso a paso, notas de depuración técnica (erratas clásicas auditadas), puente a campo moderno (FDR/TDR, Scholander, RDC, $K_c$ dual/NDVI, pulsos, VFD) y micro-chequeos activos.
- **5 Visualizadores Interactivos en Tiempo Real:**
  1. Diagrama de Calidad de Agua (**FAO-29 Infiltración vs. USSL 1954** y efecto floculante).
  2. **Bulbo Húmedo** (traslape/calicata) + **Mapa de Calor 4×4 de Uniformidad ($CU$)**.
  3. **Cubo Trifásico del Suelo** (sólidos, agua, aire y alerta de anoxia $E_a < 12\%$).
  4. **Curva Característica de Retención** ($\Psi_m$ en `bar` y `pF`, poros de Sandoval y cavitación $>80\text{ cb}$).
  5. **Mezclador de Tanques de Fertirriego (A/B/C)** con compatibilidad química, curvas de solubilidad e índice salino.
- **Laboratorio Dual (10 Herramientas · 9 Motores Matemáticos + Conversor):** cada laboratorio ofrece **Modo Calculadora de Campo** (con presets reales del curso, procedimiento paso a paso en KaTeX y resumen copiable) y **Modo Práctica Guiada** con generador de ejercicios numéricos y pistas progresivas.
- **Gimnasio de Flashcards SM-2 (184 tarjetas):** algoritmo SuperMemo SM-2 con filtros por unidad y tipo (`concepto`, `formula`, `umbral`, `conversion`), atajos de teclado (`Espacio`, `1–4`) y persistencia local.
- **12 Casos Clínicos de Campo + Simulacro de Examen (80 preguntas):** escenarios reales (Cuestionario 1 A–D, Majes–Siguas, Pozo Marginal, Mezcla Maíz, Viñedo Carmenere $H_3PO_4$ PE=98, 32 Goteros Dripnet, Pie de Arado/Ladera, Tanques A/B/C y Palto Moderno) y simulacros Parcial (15 preg.) / Final Integrador (30 preg.) calificados en escala universitaria peruana **sobre 20** con **Mapa de Brechas por Unidad**.
- **Glosario Técnico Interactivo (106 términos A–Z)** y **Visor de Tablas del Curso (12 tablas oficiales)** accesibles en cualquier vista.
- **Herramientas Globales:** Buscador instantáneo (`Ctrl+K`), Conversor Agronómico Flotante, Modo Claro de alto contraste (bajo sol) / Modo Oscuro nocturno y respaldo/restauración en `.json`.

---

## Instalación como PWA (Android e iOS)

1. Abre https://jairvivashuaman30-art.github.io/irriga-studio/ en **Chrome (Android)** o **Safari (iOS)**.
2. En Android: menú `⋮` → **Instalar aplicación** / **Agregar a pantalla principal**.
3. En iOS: botón **Compartir** → **Agregar a inicio**.
4. Una vez instalada, todos los motores, lecciones, tablas, flashcards y el almacenamiento local funcionan **100% sin conexión**.

---

## Stack Tecnológico

- **React 18** + **TypeScript** + **Vite 6**
- **Tailwind CSS** (tokens de alto contraste claro/oscuro)
- **KaTeX** (renderizado matemático), **Recharts** (gráficos), **Lucide React** (iconografía)
- **vite-plugin-pwa** / **Workbox** (Service Worker precacheado offline)
- **Vitest** (suite de 36 pruebas unitarias sobre casos reales del curso)

---

## Comandos de Desarrollo

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Ejecutar suite completa de pruebas unitarias (Vitest)
npm run test

# Verificar TypeScript y generar build de producción + PWA en dist/
npm run build
```

---

## Base de Conocimiento

La fuente única de verdad del curso (sílabo, unidades I–IV, tablas exactas en JSON y auditoría de erratas técnicas) reside en `docs/base_conocimiento/`.
