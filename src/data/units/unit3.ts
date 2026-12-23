import type { StudyUnit } from '../../types/irrigation';

export const UNIT_3: StudyUnit = {
  id: 'III',
  code: 'Unidad III',
  title: 'Relaciones Hídricas Suelo–Planta–Atmósfera e Infiltración',
  shortTitle: 'Suelo, Agua & Infiltración',
  weeks: 'Semanas 10–13',
  outcome:
    'Determina las 7 variables hidrodinámicas, láminas de riego en perfiles estratificados, curva característica pF, potencial hídrico, flujo con tensiómetros e infiltración de Kostiakov.',
  accent: 'suelo',
  associatedPractices: [
    'Práctica 4 (Sem. 10): Velocidad de infiltración (doble anillo)',
    'Práctica 5 (Sem. 11): Variables hidrodinámicas del suelo',
    'Práctica 6 (Sem. 12): Densidades del suelo',
    'Práctica 7 (Sem. 13): Curvas características de humedad y tecnificación',
  ],
  lessons: [
    {
      id: 'u3-l1',
      moduleId: 'III',
      order: 1,
      title: 'El Suelo como Sistema Trifásico, Textura USDA y Estructura',
      subtitle: 'Fases sólida/líquida/gaseosa, correlaciones empíricas de textura y estructura USDA-NRCS 2007',
      durationMin: 6,
      coreIdea: [
        'El suelo agrícola es un sistema poroso trifásico. En composición ideal (en volumen) presenta 50% fase sólida (45% mineral + 5% materia orgánica), ~25% fase líquida (solución suelo) y ~25% fase gaseosa, debiendo conservar siempre un espacio aéreo mínimo deseable >12% para la respiración radicular.',
        'La textura (proporción de arena, limo y arcilla según el triángulo USDA) es una propiedad INALTERABLE por el manejo agrícola normal y define la retención de humedad y la permeabilidad.',
        'La estructura (ordenamiento de partículas en agregados, USDA-NRCS 2007) SÍ es modificable por el manejo: granular favorece infiltración rápida (>50 mm/h), bloques y prismática moderada (15–25 mm/h), mientras que laminar y columnar (típica de suelos sódicos) reducen la infiltración a <5 mm/h.',
      ],
      keyPoints: [
        { title: 'Variación trifásica por textura (curso)', detail: 'Arenoso: 64% sólidos, 9% agua, 27% aire | Franco: 55% sólidos, 28% agua, 17% aire | Arcilloso: 48% sólidos, 46% agua, 6% aire (riesgo de anoxia).' },
        { title: 'Fracciones granulométricas USDA', detail: 'Arena gruesa (2.00–0.50 mm), Arena fina (0.50–0.05 mm), Limo (0.05–0.002 mm), Arcilla (<0.002 mm).' },
        { title: 'Tipos de estructura (USDA-NRCS 2007)', detail: 'Sin estructura: grano simple, masivo. Con estructura: Granular (>50 mm/h), Bloques y Prismática (15–25 mm/h), Columnar (desmoronamiento por Na, <5 mm/h) y Laminar (eje horizontal, mal drenaje, <5 mm/h).' },
      ],
      formulas: [
        {
          label: 'Correlaciones empíricas presentadas en clase',
          formula: 'CC(\\%bm) = 0.5905(\\%\\text{Arc}) + 12.904 \\;;\\; PMP(\\%bm) = 0.2909(\\%\\text{Arc}) + 6.0648 \\;;\\; K_{sat} = 0.1701\\,e^{0.0648(\\%\\text{Are})}',
          variables: [
            { symbol: '\\%\\text{Arc}', meaning: 'Porcentaje de arcilla (R²=0.796 para CC; R²=0.754 para PMP)', unit: '%' },
            { symbol: 'K_{sat}', meaning: 'Conductividad hidráulica saturada estimada desde % Arena', unit: 'cm/h' },
          ],
        },
      ],
      thresholds: [
        { label: 'Espacio Aéreo Mínimo', range: 'Ea > 12%', meaning: 'Debajo de 12% las raíces sufren asfixia (ej. arcilloso con 6%).', status: 'critico' },
        { label: 'Estructura Granular', range: 'Infiltración > 50 mm/h', meaning: 'Óptima en horizontes A ricos en materia orgánica.', status: 'optimo' },
        { label: 'Estructura Columnar / Laminar', range: 'Infiltración < 5 mm/h', meaning: 'Nefasta: sodicidad (columnar) o compactación horizontal (laminar).', status: 'critico' },
      ],
      commonPitfall: {
        title: 'Confundir textura (inalterable) con estructura (modificable)',
        explanation: 'En un predio agrícola no puedes cambiar de arcilloso a arenoso añadiendo arena (requeriría miles de toneladas/ha), pero sí puedes mejorar la estructura agregada mediante materia orgánica, yeso y labranza adecuada.',
        howToAvoid: 'Distingue siempre: textura = tamaño de partículas (fija); estructura = agregación de partículas (manejable).',
      },
      microChecks: [
        {
          id: 'u3-l1-q1',
          question: '¿Qué tipo de estructura edáfica se asocia al desmoronamiento por exceso de Sodio (Na⁺) y presenta infiltración lenta (<5 mm/h)?',
          options: ['Granular', 'Bloques subangulares', 'Columnar', 'Grano simple'],
          correctIndex: 2,
          explanation: 'La estructura columnar (prismas con tope redondeado) es típica de horizontes afectados por sodio intercambiable y presenta infiltración muy lenta (<5 mm/h).',
        },
      ],
    },
    {
      id: 'u3-l2',
      moduleId: 'III',
      order: 2,
      title: 'Propiedades del Agua, Estados y Porosidad (Sandoval 2012)',
      subtitle: 'Molécula dipolar, agua gravitacional/capilar/higroscópica, clases de poros y pie de arado',
      durationMin: 6,
      coreIdea: [
        'La molécula de agua es dipolar (ángulo H–O–H de 104.5°), lo que explica su alto calor específico (1 cal/g), elevado calor de vaporización (540 cal/g), cohesión entre moléculas y adhesión a las partículas del suelo (capilaridad y esferas de hidratación).',
        'El agua en el suelo se divide en tres estados físicos: Gravitacional (macroporos >10 µm, drena por gravedad, no útil), Capilar (poros 10–0.2 µm, reserva útil para la planta entre CC y PMP) e Higroscópica (poros <0.2 µm, retenida >15 bar, no aprovechable).',
        'Sandoval et al. (2012) clasifican los poros por diámetro y tensión: PDR (>50 µm, 0–60 hPa), PDL (50–10 µm, 60–330 hPa), PAU (10–0.2 µm, 300–15,430 hPa) y PAI (<0.2 µm, >15,430 hPa). El pie de arado colapsa los macroporos a 25–35 cm limitando raíces y drenaje.',
      ],
      thresholds: [
        { label: 'PDR (Drenaje rápido)', range: '>50 µm | 0–60 hPa | pF 0–1.8', meaning: 'Drena en horas; garantiza aireación inmediata.', status: 'optimo' },
        { label: 'PDL (Drenaje lento)', range: '50–10 µm | 60–330 hPa | pF 1.8–2.5', meaning: 'Drena en 1–2 días hasta alcanzar Capacidad de Campo.', status: 'optimo' },
        { label: 'PAU (Agua útil / Capilar)', range: '10–0.2 µm | 300–15,430 hPa | pF 2.5–4.2', meaning: 'Almacena el Agua Disponible (AD = CC − PMP) para el cultivo.', status: 'optimo' },
        { label: 'PAI (Agua inútil / Higroscópica)', range: '<0.2 µm | >15,430 hPa | pF >4.2', meaning: 'Inaccesible para las raíces.', status: 'critico' },
      ],
      commonPitfall: {
        title: 'Pensar que el agua gravitacional es aprovechable a largo plazo',
        explanation: 'Aunque las raíces pueden absorber algo mientras drena, el agua gravitacional ocupa los macroporos desplazando el aire y percola por gravedad en 24–48 h.',
        howToAvoid: 'Calcula siempre el almacenamiento útil entre CC (0.33 bar, pF 2.5) y PMP (15 bar, pF 4.2), que corresponde a los poros PAU.',
      },
      quickTableKey: 'hidrodinamica',
      microChecks: [
        {
          id: 'u3-l2-q1',
          question: 'Según la clasificación de poros de Sandoval et al. (2012), ¿qué rango de diámetro corresponde a los Poros de Retención de Agua Útil (PAU)?',
          options: ['> 50 µm', '50 – 10 µm', '10 – 0.2 µm', '< 0.2 µm'],
          correctIndex: 2,
          explanation: 'Los PAU miden entre 10 y 0.2 µm (tensiones de 300 a 15,430 hPa, pF 2.5–4.2) y almacenan el agua capilar aprovechable.',
        },
      ],
    },
    {
      id: 'u3-l3',
      moduleId: 'III',
      order: 3,
      title: 'Las 7 Variables Hidrodinámicas y el Cubo de Suelo',
      subtitle: 'Humedad gravimétrica, Da, humedad volumétrica, porosidad, espacio aéreo, lámina y saturación',
      durationMin: 9,
      coreIdea: [
        'Las 7 variables hidrodinámicas permiten traducir el pesaje de una muestra en laboratorio (suelo húmedo Msh, suelo seco Mss, volumen total Vt y densidad de partícula Dp ≈ 2.65 g/cm³) a láminas operativas de agua en campo (cm, mm y m³/ha).',
        'El puente clave entre masa y volumen es la Densidad Aparente (Da = Mss/Vt): multiplicar θg (%) por Da/Dw (con Dw = 1 g/cm³) entrega la humedad volumétrica θv (%), la única que se multiplica directamente por la profundidad Z para obtener lámina La.',
        'Manipula el Cubo Trifásico interactivo debajo para ver cómo cambian simultáneamente θv, P y Ea al variar θg, Da y Dp.',
      ],
      formulas: [
        {
          label: 'Las 7 Variables Hidrodinámicas del Suelo',
          formula: '\\theta_g = \\frac{M_{sh}-M_{ss}}{M_{ss}}\\times 100 \\;;\\; D_a = \\frac{M_{ss}}{V_t} \\;;\\; \\theta_v = \\theta_g\\frac{D_a}{D_w} \\;;\\; P = \\left(1 - \\frac{D_a}{D_p}\\right)\\times 100',
          variables: [
            { symbol: 'E_a = P - \\theta_v', meaning: 'Espacio aéreo (%) — debe ser ≥12%', unit: '%' },
            { symbol: 'L_a = \\frac{\\theta_v}{100}\\cdot Z', meaning: 'Lámina de agua almacenada en espesor Z', unit: 'cm o mm' },
            { symbol: 'S = P', meaning: 'Punto de saturación (todos los poros llenos de agua)', unit: '%' },
          ],
        },
      ],
      workedExample: {
        title: 'Ejercicio Clásico del Curso: Cubo de Suelo 12×12×12 cm',
        statement: 'Cubo Vt = 1,728 cm³ (A = 144 cm²), Dp = 2.65 g/cm³. A CC: Msh = 3,034.41 g (Mw = 476.97 g). A PMP: Msh = 2,783.80 g (Mw = 226.36 g).',
        steps: [
          { step: 'Masa de suelo seco (Mss)', calculation: '3034.41 − 476.97', result: '2,557.44 g' },
          { step: 'Densidad aparente (Da)', formula: 'D_a = 2557.44 / 1728', calculation: '2557.44 / 1728', result: '1.48 g/cm³' },
          { step: 'Humedad gravimétrica CC y PMP', calculation: 'θg,CC = 476.97/2557.44×100; θg,PMP = 226.36/2557.44×100', result: '18.65% y 8.85%' },
          { step: 'Humedad volumétrica CC y PMP', calculation: 'θv = θg × 1.48', result: '27.60% y 13.10% (AD = 14.50%)' },
          { step: 'Porosidad (P) y Espacio Aéreo (Ea a CC)', formula: 'P = (1 - 1.48/2.65)\\times 100', calculation: '44.15% − 27.60%', result: 'P = 44.15% | Ea = 16.55% (aireación óptima)' },
        ],
        conclusion: 'El cubo almacena 14.50% volumétrico de agua disponible y conserva 16.55% de espacio aéreo (>12%) a Capacidad de Campo.',
      },
      commonPitfall: {
        title: 'Omitir los paréntesis en la porosidad o multiplicar θg directo por Z sin Da',
        explanation: 'Escribir 1 - Da/Dp × 100 sin paréntesis produce valores negativos absurdos; multiplicar θg por Z sin incluir Da subestima la lámina en un factor igual a Da (~1.4×).',
        howToAvoid: 'Usa siempre P(%) = (1 - Da/Dp) × 100 y verifica si los datos de humedad vienen en base gravimétrica (requiere Da) o volumétrica (no multiplicar de nuevo por Da).',
      },
      debugNote: {
        title: 'Nota de Depuración #5: Paréntesis en Porosidad y símbolo Da',
        slideText: 'La diapositiva de Suelo–Agua–Planta 1 mostraba P = 1 - Da/Dp × 100 sin paréntesis y usó el símbolo θv en un cuadro de Da.',
        correction: 'En IrrigaStudio (`soilPhysics.ts`) se programa estrictamente P(%) = (1 − Da/Dp) × 100 y se emplea siempre el símbolo Da para densidad aparente.',
      },
      visualizerId: 'soil-phase-cube',
      microChecks: [
        {
          id: 'u3-l3-q1',
          question: 'Un suelo presenta Da = 1.40 g/cm³, Dp = 2.65 g/cm³ y θg = 20%. ¿Cuál es su porosidad P y su espacio aéreo Ea?',
          options: [
            'P = 47.17% y Ea = 19.17%',
            'P = 52.83% y Ea = 32.83%',
            'P = 47.17% y Ea = 27.17%',
            'P = 38.00% y Ea = 10.00%',
          ],
          correctIndex: 0,
          explanation: 'P = (1 − 1.40/2.65)×100 = 47.17%; θv = 20 × 1.40 = 28.0%; Ea = 47.17 − 28.0 = 19.17%.',
        },
      ],
    },
    {
      id: 'u3-l4',
      moduleId: 'III',
      order: 4,
      title: 'Umbral de Riego p (FAO-56), AFA y Lámina de Riego (Lr)',
      subtitle: 'Cálculo de lámina en perfiles estratificados, corrección por pedregosidad y frente húmedo',
      durationMin: 8,
      coreIdea: [
        'No se espera a que el suelo llegue al PMP para regar: se agota únicamente una fracción llamada Umbral de Riego o Agotamiento Permisible (p), que define el Agua Fácilmente Aprovechable (AFA = p × AD).',
        'El umbral p varía entre 0.30 (cultivos de raíces superficiales y alta demanda, ETc > 8 mm/d) y 0.70 (raíces profundas y baja demanda, ETc < 3 mm/d). FAO-56 ajusta el valor de tabla según ETc: p = p_tabla + 0.04(5 − ETc), acotado entre 0.10 y 0.80.',
        'En suelos pedregosos las piedras ocupan volumen sin retener agua, por lo que se aplica el factor (1 − P_ped/100). En suelos estratificados (varios horizontes), la lámina total es la suma de Lr de cada horizonte hasta la profundidad efectiva de raíces.',
      ],
      formulas: [
        {
          label: 'Ajuste FAO-56 del umbral p y Lámina de Riego Lr (con pedregosidad)',
          formula: 'p = \\text{clamp}(p_{tabla} + 0.04(5 - ET_c),\\; 0.10,\\; 0.80)',
          variables: [
            { symbol: 'p_{tabla}', meaning: 'Fracción de agotamiento estándar FAO-56 (para ETc = 5 mm/d)', unit: 'fracción' },
          ],
        },
        {
          label: 'Lámina de riego (base gravimétrica y base volumétrica)',
          formula: 'L_r = \\frac{CC_g - PMP_g}{100}\\cdot\\frac{D_a}{D_w}\\cdot Z\\cdot\\left(1 - \\frac{P_{ped}}{100}\\right)\\cdot p \\quad ; \\quad L_r = \\frac{CC_v - PMP_v}{100}\\cdot Z\\cdot\\left(1 - \\frac{P_{ped}}{100}\\right)\\cdot p',
          variables: [
            { symbol: 'Z', meaning: 'Espesor del horizonte o profundidad radicular', unit: 'cm o mm' },
            { symbol: 'P_{ped}', meaning: 'Porcentaje volumétrico de pedregosidad / gravas', unit: '%' },
          ],
        },
      ],
      workedExample: {
        title: 'Ejercicio Resuelto: Lámina de Riego en Papa (y saturación de 25 cm)',
        statement: 'Cultivo de papa: CCg = 27%, PMPg = 13%, Da = 1.35 g/cm³, Z = 50 cm, p = 0.30, sin pedregosidad.',
        steps: [
          { step: 'Agua Disponible (AD)', formula: 'AD = \\frac{27 - 13}{100} \\times 1.35 \\times 50', calculation: '0.14 × 1.35 × 50', result: 'AD = 9.45 cm (94.5 mm)' },
          { step: 'Lámina de Riego (Lr = AFA)', formula: 'L_r = 9.45 \\times 0.30', calculation: '9.45 × 0.30', result: 'Lr = 2.835 cm = 28.35 mm = 283.5 m³/ha' },
        ],
        conclusion: 'Cada evento de riego debe reponer exactamente 28.35 mm (283.5 m³/ha) cuando el perfil alcance el 30% de agotamiento del agua disponible.',
      },
      commonPitfall: {
        title: 'Multiplicar por Da cuando CC y PMP ya están en base volumétrica',
        explanation: 'Si el reporte de laboratorio o curva característica entrega θv (volumétrica), Da ya está implícita. Volver a multiplicar por Da infla artificialmente la lámina en ~35–50%.',
        howToAvoid: 'Verifica siempre las unidades del laboratorio: "% gravimétrica / base masa" usa Da; "% volumétrica / base volumen" NO usa Da.',
      },
      quickTableKey: 'kc_p',
      microChecks: [
        {
          id: 'u3-l4-q1',
          question: 'Si la demanda evaporativa ETc sube de 5 mm/d a 8 mm/d para un cultivo con p_tabla = 0.30, ¿cómo cambia su umbral p según FAO-56?',
          options: [
            'Sube a 0.42 (riegos más espaciados)',
            'Baja a 0.18 (riegos más frecuentes para evitar estrés)',
            'Se mantiene fijo en 0.30',
            'Se duplica a 0.60',
          ],
          correctIndex: 1,
          explanation: 'p = 0.30 + 0.04(5 − 8) = 0.30 − 0.12 = 0.18: a mayor demanda atmosférica, las raíces toleran menos agotamiento antes de estresarse.',
        },
      ],
    },
    {
      id: 'u3-l5',
      moduleId: 'III',
      order: 5,
      title: 'Curva Característica de Humedad (Ψm vs. θv y Escala pF)',
      subtitle: 'Comparación entre texturas Arenosa, Franca, Franco Arcillosa y Arcillosa',
      durationMin: 8,
      coreIdea: [
        'La curva característica (o curva de retención de humedad) relaciona el contenido volumétrico de agua (θv) con la energía de retención (Ψm en bar, hPa o en escala logarítmica pF = log₁₀(hPa)).',
        'Los suelos arcillosos retienen mucha mayor humedad volumétrica a cualquier tensión, pero también tienen un PMP muy alto (31.08% en los datos del curso), por lo que gran parte del agua queda fuertemente retenida. Los suelos francos maximizan el agua fácilmente aprovechable con excelente aireación.',
        'Explora el visualizador interactivo debajo alternando entre el eje lineal (bar) y el logarítmico (pF), y mueve la succión de 0 a 15 bar para ver qué poros se vacían y en qué punto cavita un tensiómetro.',
      ],
      formulas: [
        {
          label: 'Escala logarítmica pF (Schofield)',
          formula: 'pF = \\log_{10}(|\\Psi_m\\text{ en cm H}_2\\text{O o hPa}|)',
          variables: [
            { symbol: 'pF = 2.5', meaning: 'Capacidad de Campo (~330 hPa ≈ 0.33 bar)', unit: 'adim.' },
            { symbol: 'pF = 4.2', meaning: 'Punto de Marchitez Permanente (~15,000 hPa ≈ 15 bar)', unit: 'adim.' },
          ],
        },
      ],
      thresholds: [
        { label: 'Arenosa (curso)', range: 'CC 8.39% | PMP 3.40%', meaning: 'AD = 4.99% vol; drena rápido, requiere riegos ligeros y frecuentes.', status: 'alerta' },
        { label: 'Franca (curso)', range: 'CC 27.58% | PMP 13.10%', meaning: 'AD = 14.48% vol; equilibrio óptimo entre almacenamiento y aireación.', status: 'optimo' },
        { label: 'Franco Arcillosa (curso)', range: 'CC 33.73% | PMP 20.58%', meaning: 'AD = 13.15% vol; buena retención, vigilar drenaje.', status: 'optimo' },
        { label: 'Arcillosa (curso)', range: 'CC 42.78% | PMP 31.08%', meaning: 'AD = 11.70% vol; alta agua retenida pero PMP muy elevado y baja aireación.', status: 'alerta' },
      ],
      commonPitfall: {
        title: 'Creer que el suelo arcilloso siempre ofrece más agua aprovechable que el franco',
        explanation: 'Aunque el arcilloso tiene θv = 42.78% a CC (vs 27.58% en franco), su PMP es 31.08% (vs 13.10%), resultando en menos AD (11.70% vs 14.48%) y mayor riesgo de anoxia.',
        howToAvoid: 'Resta siempre CC − PMP para conocer el Agua Disponible real y observa la pendiente de la curva entre pF 2.5 y 4.2.',
      },
      visualizerId: 'retention-curve',
      modernBridge: {
        title: 'Sensores continuos FDR / TDR frente al límite del tensiómetro',
        content: 'Los sensores capacitivos multinivel (FDR/TDR) miden θv y CE cada 15 min a 10, 20, 30, 50 y 70 cm, superando el límite físico de cavitación (~80 cb) del tensiómetro y permitiendo visualizar el avance exacto del frente húmedo.',
        tools: ['Sondas capacitivas FDR multinivel', 'Reflectometría TDR', 'Telemetría de frente húmedo'],
      },
      microChecks: [
        {
          id: 'u3-l5-q1',
          question: 'En los datos de curvas características del curso, ¿qué textura presenta mayor Agua Disponible volumétrica (CC − PMP)?',
          options: [
            'Arenosa (8.39 − 3.40 = 4.99%)',
            'Franca (27.58 − 13.10 = 14.48%)',
            'Arcillosa (42.78 − 31.08 = 11.70%)',
            'Todas tienen exactamente la misma AD',
          ],
          correctIndex: 1,
          explanation: 'El suelo franco logra el mayor rango útil (14.48% volumétrico) gracias a su balance de mesoporos PAU sin un PMP excesivo.',
        },
      ],
    },
    {
      id: 'u3-l6',
      moduleId: 'III',
      order: 6,
      title: 'Potencial Hídrico (Ψw), Tensiómetros y Flujo en Ladera',
      subtitle: 'Los 4 componentes de Ψw, corrección de columna de agua, equilibrio hidrostático y ladera 30%',
      durationMin: 8,
      coreIdea: [
        'El agua en el suelo siempre fluye de zonas de MAYOR potencial total (menos negativo) hacia zonas de MENOR potencial total (más negativo). El potencial total suma 4 componentes: Ψw = Ψg + Ψm + Ψp + Ψs.',
        'Ψm (<0, fuerzas capilares en suelo no saturado) y Ψp (>0, presión hidrostática bajo nivel freático) son mutuamente excluyentes en un mismo punto. El tensiómetro mide Ψm en centibares (1 cb = 0.01 bar ≈ 10 cm H₂O), y su lectura debe corregirse por la altura de la columna de agua (Zg + Zc).',
        'En equilibrio hidrostático sobre un nivel freático a profundidad Z_NF, el potencial total Ψw es constante e igual a −Z_NF en todo el perfil (sin flujo vertical).',
      ],
      formulas: [
        {
          label: 'Potencial total y corrección de lectura de tensiómetro',
          formula: '\\Psi_w = \\Psi_g + \\Psi_m + \\Psi_p + \\Psi_s \\quad ; \\quad \\Psi_t(\\text{cm}) = -L_{vac}(\\text{cb})\\times 10 + (Z_g + Z_c)',
          variables: [
            { symbol: 'L_{vac}', meaning: 'Lectura del vacuómetro del tensiómetro', unit: 'cb' },
            { symbol: 'Z_g', meaning: 'Altura del vacuómetro sobre la superficie del suelo', unit: 'cm' },
            { symbol: 'Z_c', meaning: 'Profundidad de la cápsula cerámica bajo la superficie', unit: 'cm' },
          ],
        },
      ],
      thresholds: [
        { label: '0 – 10 cb', range: 'Agua libre / Saturado', meaning: 'Exceso de humedad; suspender riego para airear.', status: 'alerta' },
        { label: '10 – 20 cb', range: 'Óptimo', meaning: 'Humedad ideal de mínimo esfuerzo radicular.', status: 'optimo' },
        { label: '30 – 60 cb', range: 'Inicio de riego', meaning: 'Según textura: ~30 cb arenosos, 45–60 cb francos/arcillosos.', status: 'alerta' },
        { label: '> 70 cb (>80 cb)', range: 'Estrés / Cavitación', meaning: 'Estrés hídrico severo; arriba de 80 cb entra aire al tensiómetro.', status: 'critico' },
      ],
      workedExample: {
        title: 'Ejercicios 9 y 10: Tensiómetros en Ladera 30% y Equilibrio con NF a 80 cm',
        statement: '1) En ladera con pendiente 30%, T1 = 45 cb (arriba) y T2 = 35 cb (abajo). Halla la distancia inclinada de equilibrio (sin flujo). 2) Corrección tensiómetro: Lvac=12 cb, Zg=20 cm, Zc=50 cm.',
        steps: [
          { step: 'Desnivel de equilibrio Δh', formula: '\\Delta h = |45 - 35|\\times 10', calculation: '10 × 10', result: 'Δh = 100 cm' },
          { step: 'Distancia horizontal (pendiente 30%)', formula: 'D_{horiz} = 100 / 0.30', calculation: '100 / 0.30', result: '333.33 cm' },
          { step: 'Distancia inclinada sobre la ladera', formula: 'd = \\sqrt{333.33^2 + 100^2}', calculation: '√(121,111)', result: '348.01 cm (3.48 m)' },
          { step: 'Corrección por columna de agua', formula: '\\Psi_t = -12\\times 10 + (20 + 50)', calculation: '-120 + 70', result: '-50 cm = -5 cb' },
        ],
        conclusion: 'A 3.48 m sobre la ladera, el mayor potencial gravitacional de T1 compensa exactamente su menor potencial matricial, anulando el flujo neto.',
      },
      commonPitfall: {
        title: 'Pensar que el agua siempre fluye del punto más húmedo al más seco',
        explanation: 'El agua fluye según el potencial TOTAL (Ψg + Ψm), no solo según Ψm. Un punto más húmedo ubicado abajo puede estar en equilibrio con uno más seco arriba, o drenar hacia abajo por gravedad.',
        howToAvoid: 'Suma siempre Ψg + Ψm en la misma unidad (cm H₂O) y el mismo plano de referencia antes de decidir la dirección del flujo.',
      },
      modernBridge: {
        title: 'Potencial xilemático (Scholander) y Riego Deficitario Controlado (RDC)',
        content: 'En frutales de exportación (palto, vid, cítricos, arándano), medir directamente la planta con cámara de presión Scholander (Ψ_xil), dendrómetros o termometría infrarroja (CWSI) permite aplicar RDC ahorrando 15–25% de agua y mejorando calidad de fruto.',
        tools: ['Cámara de presión Scholander', 'Dendrómetros de tronco', 'Termometría infrarroja (CWSI)'],
      },
      microChecks: [
        {
          id: 'u3-l6-q1',
          question: 'En equilibrio hidrostático con nivel freático a 80 cm de profundidad (plano de referencia en superficie z=0), ¿cuál es Ψm en la superficie (z=0) y Ψp a 110 cm?',
          options: [
            'Ψm = -80 cm y Ψp = +30 cm',
            'Ψm = 0 cm y Ψp = -30 cm',
            'Ψm = -110 cm y Ψp = +80 cm',
            'Ψm = -30 cm y Ψp = +110 cm',
          ],
          correctIndex: 0,
          explanation: 'Con Ψw = -80 cm constante: en z=0 (Ψg=0) → Ψm = -80 cm; en z=110 (Ψg=-110) → Ψp = +30 cm (sumando -80 cm).',
        },
      ],
    },
    {
      id: 'u3-l7',
      moduleId: 'III',
      order: 7,
      title: 'Infiltración y Modelo de Kostiakov (Doble Anillo)',
      subtitle: 'Zonas del perfil húmedo, ecuaciones VI y I_cum, tiempo básico Tb, VIb (Brouwer) y despeje de To',
      durationMin: 8,
      coreIdea: [
        'La infiltración es la entrada vertical de agua al perfil, atravesando 5 zonas: saturación → transición → transmisión → mojado → frente de mojado. Disminuye con el tiempo (y cuando el suelo parte más húmedo o compactado) hasta estabilizarse en la Velocidad de Infiltración Básica (VIb).',
        'El ensayo de campo con infiltrómetro de doble anillo (el anillo externo actúa como tampón evitando flujo lateral) se ajusta por regresión potencial log-log al modelo de Kostiakov: lámina acumulada I = A·To^B (cm) y velocidad instantánea VI = a·To^b (cm/h), con To en minutos y −1 < b < 0.',
        'La infiltración básica VIb se alcanza en el tiempo básico Tb = −600·b (cuando el cambio relativo de VI es ≤10%/h) y define la textura hidráulica según Brouwer et al. (1988) y la tasa máxima admisible de aspersión.',
      ],
      formulas: [
        {
          label: 'Modelo de Kostiakov y relación analítica exacta (To en min, I en cm, VI en cm/h)',
          formula: 'I = A\\,T_o^B \\quad ; \\quad VI = a\\,T_o^b \\quad \\Longleftrightarrow \\quad A = \\frac{a}{60(b+1)},\\; B = b + 1',
          variables: [
            { symbol: 'T_o', meaning: 'Tiempo de oportunidad de contacto agua–suelo', unit: 'min' },
            { symbol: 'a,\\,b', meaning: 'Coeficiente y exponente de velocidad instantánea (-1 < b < 0)', unit: 'cm/h, adim.' },
          ],
        },
        {
          label: 'Tiempo básico (Tb), VI básica (VIb) y despeje de To para una lámina La',
          formula: 'T_b = -600\\,b \\quad ; \\quad VI_b = a\\,(-600\\,b)^b \\quad ; \\quad T_o = \\left(\\frac{L_a}{A}\\right)^{1/B}',
          variables: [
            { symbol: 'T_b', meaning: 'Tiempo básico de estabilización', unit: 'min' },
            { symbol: 'VI_b', meaning: 'Velocidad de infiltración básica (multiplicar ×10 para mm/h)', unit: 'cm/h' },
          ],
        },
      ],
      thresholds: [
        { label: 'Arcillosa (Brouwer 1988)', range: '< 5 mm/h', meaning: 'Infiltración muy lenta; riesgo alto de encharcamiento.', status: 'alerta' },
        { label: 'Franco Arcillosa', range: '5 – 10 mm/h', meaning: 'Infiltración lenta.', status: 'optimo' },
        { label: 'Franca', range: '10 – 20 mm/h', meaning: 'Infiltración moderada óptima para la mayoría de sistemas.', status: 'optimo' },
        { label: 'Franco Arenosa', range: '20 – 30 mm/h', meaning: 'Moderadamente rápida.', status: 'optimo' },
        { label: 'Arenosa', range: '> 30 mm/h', meaning: 'Rápida; inadecuada para surcos largos (percolación).', status: 'alerta' },
      ],
      workedExample: {
        title: 'Casos Resueltos 1 y 2 de Infiltración de Kostiakov',
        statement: 'Caso 1: I = 0.587·To^0.51; hallar To para infiltrar 8.4 cm. Caso 2: VI = 23.0·To^(-0.52) cm/h, Z=90 cm, CCv=32%, PMPv=16%, p=0.50.',
        steps: [
          { step: 'Caso 1 — Despeje directo de To', formula: 'T_o = (8.4 / 0.587)^{1/0.51}', calculation: '(14.31)^1.9608', result: 'To = 184.5 min (3.08 h)' },
          { step: 'Caso 2 — Lámina objetivo La', formula: 'L_a = (0.32 - 0.16) \\times 90 \\times 0.50', calculation: '0.16 × 90 × 0.50', result: 'La = 7.2 cm' },
          { step: 'Caso 2 — Integración a I = A·To^B', formula: 'B = 0.48,\\; A = 23 / (60 \\times 0.48)', calculation: 'A = 0.7986', result: 'To = (7.2 / 0.7986)^(1/0.48) = 97.6–97.7 min' },
        ],
        conclusion: 'Conocer la curva de Kostiakov permite calcular el tiempo exacto de riego por superficie y fijar el límite superior de intensidad en aspersión.',
      },
      commonPitfall: {
        title: 'Olvidar el factor 60 al integrar VI (cm/h) hacia I (cm) con To en minutos',
        explanation: 'Como VI viene en cm/h y To en minutos, olvidar el factor 60 en A = a / [60(b+1)] multiplica por 60 la lámina infiltrada.',
        howToAvoid: 'Verifica siempre las unidades: 1 h = 60 min, por eso a = 60·A·B y A = a / [60(b+1)].',
      },
      microChecks: [
        {
          id: 'u3-l7-q1',
          question: 'Si la ecuación de velocidad de infiltración es VI = 23·To^(-0.50) (cm/h, To en min), ¿cuál es el tiempo básico Tb?',
          options: ['30 min', '150 min', '300 min', '600 min'],
          correctIndex: 2,
          explanation: 'Tb = -600·b = -600 × (-0.50) = 300 minutos (5 horas).',
        },
      ],
    },
  ],
};
