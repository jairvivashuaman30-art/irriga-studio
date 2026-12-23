import type { StudyUnit } from '../../types/irrigation';

export const UNIT_1: StudyUnit = {
  id: 'I',
  code: 'Unidad I',
  title: 'Química y Calidad del Agua para Riego',
  shortTitle: 'Calidad de Agua',
  weeks: 'Semanas 1–4',
  outcome:
    'Diagnostica integralmente los 4 peligros del agua de riego (salinidad, sodicidad, toxicidad y obturación) aplicando USSL 1954, FAO-29 e índices avanzados.',
  accent: 'agua',
  associatedPractices: ['Práctica 1 (Sem. 3): Interpretación de análisis de agua para recomendaciones de uso'],
  lessons: [
    {
      id: 'u1-l1',
      moduleId: 'I',
      order: 1,
      title: 'Composición del Agua, Partículas USDA y Desarenador',
      subtitle: 'Sólidos no disueltos vs. sales solubles y dimensionamiento básico de sedimentación',
      durationMin: 6,
      coreIdea: [
        'La calidad del agua de riego queda determinada por la composición y concentración de dos grandes fracciones: sólidos no disueltos (en suspensión) y sólidos disueltos (sales solubles).',
        'En riego localizado (RLAF), los sólidos en suspensión (arenas, limos, arcillas, materia orgánica, coloides y microorganismos) deben eliminarse mediante desarenadores, hidrociclones y filtros de grava/malla/anillas para evitar obturaciones. En riego superficial pueden incluso aportar fertilidad o alterar la textura superficial.',
        'Los 6 parámetros diagnósticos del agua son: (1) pH, (2) CEa a 25 °C, (3) cationes y aniones, (4) RAS, (5) elementos tóxicos y (6) sólidos en suspensión; estos se traducen en los 4 peligros clásicos: salinidad, sodicidad, toxicidad y obturación.',
      ],
      keyPoints: [
        { title: 'Clasificación USDA por diámetro equivalente', detail: 'Gravas (>2000 µm) | Arenas (2000–50 µm) | Limo (50–2 µm) | Arcilla (<2 µm) | Micelas coloidales (<1 µm hasta 10 Å) | Iones (<10 Å).' },
        { title: 'Sales disueltas principales', detail: 'Cationes (Ca²⁺, Mg²⁺, Na⁺, K⁺), Aniones (Cl⁻, SO₄²⁻, HCO₃⁻, CO₃²⁻, NO₃⁻) y elementos menores (B, metales pesados).' },
      ],
      formulas: [
        {
          label: 'Longitud de un desarenador de flujo horizontal',
          formula: 'L = \\frac{V_h}{V_s} \\cdot h',
          variables: [
            { symbol: 'L', meaning: 'Longitud útil del canal desarenador', unit: 'm' },
            { symbol: 'V_h', meaning: 'Velocidad horizontal del flujo de agua', unit: 'm/h' },
            { symbol: 'V_s', meaning: 'Velocidad de sedimentación (caída) de la partícula', unit: 'm/h' },
            { symbol: 'h', meaning: 'Altura o tirante de agua en el desarenador', unit: 'm' },
          ],
        },
      ],
      thresholds: [
        { label: 'Gravas / Arenas', range: '> 50 µm', meaning: 'Sedimentan rápido → desarenadores e hidrociclones.', status: 'alerta' },
        { label: 'Limos / Arcillas', range: '50 – <2 µm', meaning: 'Requieren filtros de grava, malla o anillas (≤1/10 paso emisor).', status: 'alerta' },
        { label: 'Iones solubles', range: '< 10 Å', meaning: 'No se filtran mecánicamente; se manejan químicamente o por lavado.', status: 'optimo' },
      ],
      commonPitfall: {
        title: 'Creer que un filtro de malla o grava reduce la salinidad (CEa)',
        explanation: 'Las sales disueltas son iones (<10 Å) que atraviesan cualquier filtro agrícola convencional sin alteración alguna.',
        howToAvoid: 'Usa filtros exclusivamente para sólidos en suspensión y algas; la salinidad solo se gestiona con lavado (FL), mezcla de aguas o ósmosis inversa.',
      },
      microChecks: [
        {
          id: 'u1-l1-q1',
          question: 'En un desarenador horizontal, si la velocidad horizontal Vh se duplica manteniendo constante Vs y h, ¿qué ocurre con la longitud L necesaria?',
          options: [
            'Se reduce a la mitad',
            'Se duplica',
            'Permanece invariable',
            'Se cuadruplica',
          ],
          correctIndex: 1,
          explanation: 'Al ser L = (Vh/Vs)·h directamente proporcional a Vh, una mayor velocidad horizontal exige un canal más largo para que la partícula alcance el fondo.',
        },
      ],
    },
    {
      id: 'u1-l2',
      moduleId: 'I',
      order: 2,
      title: 'pH, Dinámica del Carbono, Corrosión e Incrustación',
      subtitle: 'Equilibrio H₂CO₃ / HCO₃⁻ / CO₃²⁻ y efectos sobre redes metálicas y goteros',
      durationMin: 5,
      coreIdea: [
        'El pH mide la actividad de protones y gobierna directamente la especiación del sistema carbónico del agua: por debajo de pH 4.3 predomina el ácido carbónico (H₂CO₃); entre pH 4.3 y 8.3 predomina el bicarbonato (HCO₃⁻, pico ~98% a pH 8.3); por encima de pH 8.3 aparece el carbonato (CO₃²⁻).',
        'El rango normal de pH para aguas de riego según FAO-29 es 6.5 – 8.4. Valores extremos provocan desequilibrios nutricionales y dañan la infraestructura hidráulica.',
        'Las aguas ácidas con altos sólidos disueltos y oxígeno disuelto corroen tuberías metálicas, mientras que las aguas alcalinas con calcio y bicarbonatos (o hierro >0.5 ppm) precipitan costras minerales e incrustan goteros.',
      ],
      thresholds: [
        { label: 'pH Normal de Riego (FAO-29)', range: '6.5 – 8.4', meaning: 'Rango agronómico aceptable; vigilar tendencia con ISL.', status: 'optimo' },
        { label: 'Riesgo Corrosivo', range: 'pH ácido, OD > 2 ppm, STD > 1000 ppm', meaning: 'Deforma y reduce el calibre de tuberías y accesorios metálicos.', status: 'critico' },
        { label: 'Riesgo Incrustante', range: 'pH > 7.5 + Ca/HCO₃ o Fe > 0.5 ppm', meaning: 'Precipitación de CaCO₃ y óxidos de hierro que tapan emisores.', status: 'alerta' },
        { label: 'Pico de Bicarbonato (HCO₃⁻)', range: 'pH 4.3 – 8.3 (máx. ~8.3)', meaning: 'Casi todo el carbono inorgánico está como HCO₃⁻ (~98% a pH 8.3).', status: 'alerta' },
      ],
      commonPitfall: {
        title: 'Asumir que un pH de 7.8 garantiza ausencia de incrustaciones',
        explanation: 'Un agua a pH 7.8 está dentro del rango FAO-29 (6.5–8.4), pero si contiene alto Ca²⁺ y HCO₃⁻ puede tener un Índice de Saturación de Langelier (ISL) positivo y taponar goteros rápidamente.',
        howToAvoid: 'Complementa siempre la lectura de pH con el cálculo de pHc e ISL (Langelier) y la concentración de HCO₃⁻.',
      },
      quickTableKey: 'fao29',
      microChecks: [
        {
          id: 'u1-l2-q1',
          question: '¿A partir de qué pH comienza a aparecer de forma significativa el ion carbonato (CO₃²⁻) en el agua de riego?',
          options: ['pH > 4.3', 'pH > 6.5', 'pH > 8.3', 'pH > 10.5'],
          correctIndex: 2,
          explanation: 'Entre pH 4.3 y 8.3 domina el bicarbonato (HCO₃⁻); solo por encima de pH 8.3 aparece el carbonato (CO₃²⁻) en proporciones crecientes.',
        },
      ],
    },
    {
      id: 'u1-l3',
      moduleId: 'I',
      order: 3,
      title: 'Salinidad (CEa), Potencial Osmótico y Carga de Sales por Hectárea',
      subtitle: 'Equivalencias exactas de CEa, potencial total Ψt y comparación Surcos vs. RLAF',
      durationMin: 7,
      coreIdea: [
        'La Conductividad Eléctrica del agua (CEa, medida a 25 °C en dS/m) estima la concentración total de sales solubles. Su efecto agronómico principal es osmótico: vuelve más negativo el potencial osmótico (Ψo) y dificulta que las raíces absorban agua aunque el suelo esté húmedo.',
        'El potencial total que enfrenta la planta en un suelo no saturado suma el potencial matricial y el osmótico: Ψt = Ψm + Ψo. Dos suelos a la misma Capacidad de Campo (-0.33 bar) tienen disponibilidad muy distinta si difieren en salinidad.',
        'Además, cada milímetro de agua salina aporta una masa real de sales al perfil (1 mm = 10 m³/ha). Por ello, regar por goteo con 500 mm deposita menos de la mitad de sales por hectárea que un riego ineficiente por surcos de 1,176 mm.',
      ],
      formulas: [
        {
          label: 'Equivalencias exactas de salinidad (corregidas)',
          formula: '1\\text{ dS/m} = 1\\text{ mmhos/cm} = 1000\\,\\mu\\text{S/cm} \\approx 10\\text{ mEq/L} \\approx 640\\text{ mg/L (ppm)} = 0.64\\text{ g/L}',
          variables: [
            { symbol: 'CE_a', meaning: 'Conductividad eléctrica del agua a 25 °C', unit: 'dS/m' },
            { symbol: 'STD', meaning: 'Sólidos totales disueltos (CEa × 640 mg/L)', unit: 'mg/L o g/L' },
          ],
        },
        {
          label: 'Potencial osmótico (Ψo) y Potencial total (Ψt)',
          formula: '\\Psi_o\\text{ (bar)} = -0.36 \\times CE_a \\quad ; \\quad \\Psi_t = \\Psi_m + \\Psi_o',
          variables: [
            { symbol: '\\Psi_o', meaning: 'Potencial osmótico debido a sales', unit: 'bar' },
            { symbol: '\\Psi_m', meaning: 'Potencial matricial (ej. -0.33 bar en CC)', unit: 'bar' },
          ],
        },
        {
          label: 'Masa de sal depositada por hectárea',
          formula: 'M_{\\text{sal}}\\text{ (kg/ha)} = L\\text{ (mm)} \\times 10 \\times (CE_a \\times 0.64)',
          variables: [
            { symbol: 'L', meaning: 'Lámina de riego aplicada', unit: 'mm' },
            { symbol: 'CE_a \\times 0.64', meaning: 'Concentración de sales en kg/m³ (= g/L)', unit: 'g/L' },
          ],
        },
      ],
      thresholds: [
        { label: 'FAO-29 Sin restricción', range: 'CEa < 0.7 dS/m (<450 ppm)', meaning: 'Apta para la mayoría de los cultivos.', status: 'optimo' },
        { label: 'FAO-29 Ligera a moderada', range: '0.7 – 3.0 dS/m (450–2000 ppm)', meaning: 'Requiere manejo de fracción de lavado y selección de cultivo.', status: 'alerta' },
        { label: 'FAO-29 Severa', range: 'CEa > 3.0 dS/m (>2000 ppm)', meaning: 'Restricción severa; exige cultivos tolerantes, mezcla o lavado alto.', status: 'critico' },
      ],
      commonPitfall: {
        title: 'Invertir la conversión entre µS/cm y dS/m',
        explanation: 'Un error clásico (presente incluso en una diapositiva original) es multiplicar por 1000 al pasar de µS/cm a dS/m, obteniendo cifras absurdas.',
        howToAvoid: 'Recuerda que 1 dS/m = 1000 µS/cm: para pasar de µS/cm a dS/m siempre se DIVIDE entre 1000 (ej. 1500 µS/cm = 1.5 dS/m).',
      },
      workedExample: {
        title: 'Ejercicios A y B del Curso: Potencial Total y Masa de Sal por Hectárea',
        statement: '1) Un suelo uniforme a CC (Ψm = -0.33 bar) tiene Sector A (CE = 1.0 dS/m) y Sector B (CE = 5.5 dS/m). 2) Con agua de CEa = 1.0 dS/m (0.64 g/L), compara la carga de sales en Surcos (1,176.47 mm) vs. RLAF/Goteo (500 mm).',
        steps: [
          { step: 'Sector A (CE = 1.0 dS/m)', formula: '\\Psi_t = -0.33 + (-0.36 \\times 1.0)', calculation: '-0.33 - 0.36', result: '-0.69 bar' },
          { step: 'Sector B (CE = 5.5 dS/m)', formula: '\\Psi_t = -0.33 + (-0.36 \\times 5.5)', calculation: '-0.33 - 1.98', result: '-2.31 bar' },
          { step: 'Sales en Surcos (11,764.7 m³/ha)', calculation: '11,764,700 L × 0.64 g/L', result: '7,529 kg sal/ha' },
          { step: 'Sales en Goteo RLAF (5,000 m³/ha)', calculation: '5,000,000 L × 0.64 g/L', result: '3,200 kg sal/ha' },
        ],
        conclusion: 'Con igual humedad física, el cultivo sufre mucho más en Sector B (-2.31 vs -0.69 bar); además, la eficiencia del goteo reduce más del 57% la masa de sales ingresada al suelo.',
      },
      debugNote: {
        title: 'Nota de Depuración #3: Unidades de CEa (µS/cm ↔ dS/m)',
        slideText: 'La diapositiva de Calidad de Agua anotaba erróneamente dS/m = µS/cm × 1000.',
        correction: '1 dS/m = 1000 µS/cm. En IrrigaStudio (`unitConverter.ts`) toda conversión de µS/cm a dS/m divide exactamente entre 1000.',
      },
      microChecks: [
        {
          id: 'u1-l3-q1',
          question: 'Un agua reporta CEa = 2,500 µS/cm. ¿Cuál es su CEa en dS/m y su potencial osmótico Ψo aproximado?',
          options: [
            '2.5 dS/m y -0.90 bar',
            '25.0 dS/m y -9.0 bar',
            '0.25 dS/m y -0.09 bar',
            '2,500,000 dS/m y -900 bar',
          ],
          correctIndex: 0,
          explanation: '2,500 / 1000 = 2.5 dS/m; Ψo = -0.36 × 2.5 = -0.90 bar.',
        },
      ],
    },
    {
      id: 'u1-l4',
      moduleId: 'I',
      order: 4,
      title: 'Iones Mayores, RAS y Fitotoxicidad (Na, Cl, B y Metales)',
      subtitle: 'Efecto floculante vs. dispersante de los cationes y sensibilidad de cultivos al Boro',
      durationMin: 7,
      coreIdea: [
        'Cada ion cumple un rol físico-químico específico en el suelo: Ca²⁺ y Mg²⁺ floculan arcillas y preservan la estructura; Na⁺ (en especial como Na₂CO₃ y NaHCO₃) dispersa los coloides, sella poros y colapsa la infiltración; CO₃²⁻ y HCO₃⁻ precipitan al Ca²⁺ aumentando el peligro relativo del Na⁺.',
        'La Relación de Adsorción de Sodio (RAS) cuantifica la dominancia del sodio frente al calcio y magnesio expresados en mEq/L.',
        'La fitotoxicidad directa por Na⁺, Cl⁻ y Boro (B) causa quemaduras foliares y defoliación (especialmente severa bajo riego por aspersión sobre follaje), mientras que los metales pesados de origen minero/industrial (Cd, Cr, Pb, Co, As, Se, Al) resultan tóxicos a menos de 1.0 ppm.',
      ],
      keyPoints: [
        { title: 'Balance iónico de control', detail: 'Un análisis de laboratorio confiable cumple Σcationes ≈ Σaniones en mEq/L (error <5%). Además, ppm = mEq/L × PE.' },
        { title: 'Sodio (Na⁺) y Cloruros (Cl⁻)', detail: 'Na⁺ produce quemaduras y amarillamiento (sensibles: frijol, palto, almendro, pecano, cítricos). Cl⁻ se absorbe pasivamente y quema desde las puntas hacia los bordes.' },
        { title: 'Boro (B)', detail: 'Microelemento esencial pero tóxico en exceso (manchas amarillas apicales): Muy sensibles (<0.5 mg/L: palto, limón, mora) hasta Muy tolerantes (6–15 mg/L: espárrago, algodón).' },
        { title: 'Hierro (Fe), Manganeso (Mn) y Nitratos (NO₃⁻)', detail: 'Fe y Mn divalentes se oxidan y precipitan tapando emisores; NO₃⁻ en exceso promueve eutrofización y crecimiento vegetativo desbalanceado.' },
      ],
      formulas: [
        {
          label: 'Relación de Adsorción de Sodio (RAS)',
          formula: 'RAS = \\frac{Na^+}{\\sqrt{\\frac{Ca^{2+} + Mg^{2+}}{2}}}',
          variables: [
            { symbol: 'Na^+, Ca^{2+}, Mg^{2+}', meaning: 'Concentración de cationes en el agua', unit: 'mEq/L' },
            { symbol: 'RAS', meaning: 'Relación de Adsorción de Sodio (riesgo de dispersión coloidal)', unit: '(mEq/L)^0.5' },
          ],
        },
      ],
      thresholds: [
        { label: 'Toxicidad Na (Aspersión)', range: '< 3 mEq/L óptimo | > 3 alerta', meaning: 'Por superficie se evalúa con RAS (<3 / 3–9 / >9).', status: 'alerta' },
        { label: 'Toxicidad Cl (Superficie)', range: '< 4 óptimo | 4–10 alerta | > 10 severo', meaning: 'En aspersión el umbral baja a >3 mEq/L.', status: 'critico' },
        { label: 'Toxicidad Boro (FAO-29)', range: '< 0.7 óptimo | 0.7–3.0 alerta | > 3.0 severo', meaning: 'Palto y limón toleran <0.5 mg/L; espárrago hasta 6–15 mg/L.', status: 'alerta' },
        { label: 'Metales Pesados', range: '< 1.0 ppm', meaning: 'Cd, Cr, Pb, Co, As, Se, Al ya generan toxicidad severa.', status: 'critico' },
      ],
      commonPitfall: {
        title: 'Introducir Na, Ca y Mg en ppm (mg/L) dentro de la fórmula del RAS',
        explanation: 'La fórmula del RAS exige estrictamente mEq/L. Usar ppm introduce errores enormes por las distintas masas y valencias de Na (PE=23), Ca (PE=20) y Mg (PE=12.15).',
        howToAvoid: 'Convierte siempre primero con mEq/L = ppm / PE antes de calcular RAS, SP, CSR o balance iónico.',
      },
      quickTableKey: 'boro',
      microChecks: [
        {
          id: 'u1-l4-q1',
          question: '¿Qué par de cultivos es "Muy sensible" al Boro (<0.5 mg/L) según la tabla del curso?',
          options: ['Espárrago y Algodón', 'Palto y Limón', 'Tomate y Alfalfa', 'Maíz y Melón'],
          correctIndex: 1,
          explanation: 'Palto, limón y mora son muy sensibles al Boro (<0.5 mg/L); en el extremo opuesto, espárrago y algodón toleran 6–15 mg/L.',
        },
      ],
    },
    {
      id: 'u1-l5',
      moduleId: 'I',
      order: 5,
      title: 'USSL 1954 vs. FAO-29 y la Crítica del Efecto Floculante',
      subtitle: 'Por qué las líneas de infiltración de FAO-29 tienen pendiente opuesta al diagrama de Richards',
      durationMin: 8,
      coreIdea: [
        'El sistema clásico del U.S. Salinity Laboratory (Richards, 1954) clasifica el agua en 16 clases combinando salinidad (C1–C4) y sodicidad (S1–S4). Sin embargo, traza las fronteras de peligro de sodio inclinadas hacia abajo, asumiendo que a mayor salinidad aumenta el peligro del sodio.',
        'La crítica fundamental de la Universidad de California (1972/1974) y FAO-29 (Ayers & Westcot, 1985) demostró lo contrario: las sales disueltas comprimen la doble capa eléctrica y ejercen un EFECTO FLOCULANTE sobre las arcillas.',
        'En consecuencia, a igual RAS, el peligro de pérdida de infiltración es MENOR cuando la salinidad (CEa) es mayor, y es MÁXIMO cuando el agua es muy pura (CEa < 0.2 dS/m). Por ello FAO-29 evalúa infiltración mediante la matriz conjunta RAS × CEa.',
      ],
      thresholds: [
        { label: 'USSL C1 / C2', range: '<0.25 / 0.25–0.75 dS/m', meaning: 'Baja y media salinidad.', status: 'optimo' },
        { label: 'USSL C3 / C4', range: '0.75–2.25 / >2.25 dS/m', meaning: 'Alta y muy alta salinidad.', status: 'critico' },
        { label: 'FAO-29 Infiltración (RAS 0–3)', range: 'CE > 0.7 sin restricción | < 0.2 severa', meaning: 'Incluso con RAS bajo, agua muy pura (<0.2 dS/m) sella el suelo.', status: 'alerta' },
        { label: 'FAO-29 Infiltración (RAS 6–12)', range: 'CE > 1.9 sin restricción | < 0.5 severa', meaning: 'Alta CEa contrarresta la dispersión de un RAS moderado.', status: 'optimo' },
      ],
      commonPitfall: {
        title: 'Diagnosticar "mala infiltración" solo porque RAS = 7',
        explanation: 'Un agua con RAS = 7 y CEa = 3.8 dS/m (como el agua de pozo del curso) tiene restricción NINGUNA de infiltración según FAO-29 porque 3.8 > 1.9 dS/m flocula las arcillas. Su problema real es la salinidad y los cloruros.',
        howToAvoid: 'Evalúa siempre el par (RAS, CEa) en la matriz conjunta de FAO-29 utilizando el visualizador interactivo debajo.',
      },
      visualizerId: 'water-quality-diagram',
      quickTableKey: 'fao29',
      microChecks: [
        {
          id: 'u1-l5-q1',
          question: 'Con un mismo RAS = 8, ¿qué agua produce MAYOR riesgo de dispersión de arcillas y pérdida de infiltración?',
          options: [
            'Un agua salina con CEa = 3.5 dS/m',
            'Un agua muy diluida con CEa = 0.3 dS/m',
            'Ambas tienen exactamente el mismo riesgo',
            'Solo depende del contenido de Boro',
          ],
          correctIndex: 1,
          explanation: 'A menor CEa desaparece el efecto floculante de las sales y el sodio dispersa los coloides con mucha mayor facilidad (restricción severa si CEa < 0.5 dS/m para RAS 6–12).',
        },
      ],
    },
    {
      id: 'u1-l6',
      moduleId: 'I',
      order: 6,
      title: 'Índices Avanzados (SP, RAS° Suárez, CSR Eaton, ISL) y Caso Agua de Pozo',
      subtitle: 'Precipitación de calcio en el suelo, carbonato residual y tendencia incrustante',
      durationMin: 9,
      coreIdea: [
        'Cuando el agua llega al suelo y se concentra por evapotranspiración, parte del Ca²⁺ puede precipitar como CaCO₃ o disolverse desde el suelo. Cuatro índices avanzados capturan esta química real: Salinidad Potencial (SP), RAS Corregido de Suárez (RAS°), Carbonato de Sodio Residual (CSR de Eaton) e Índice de Saturación de Langelier (ISL).',
        'El SP estima las sales que permanecen en solución cuando se agota el 50% de humedad útil. El RAS° reemplaza Ca²⁺ por el calcio en equilibrio Ca° interpolado de la tabla de Suárez según HCO₃⁻/Ca²⁺ y CEa.',
        'El CSR mide el exceso de carbonatos+bicarbonatos sobre calcio+magnesio, mientras que el ISL = pHa − pHc predice si el agua incrusta (ISL > 0) o corroe (ISL < 0) los emisores.',
      ],
      formulas: [
        {
          label: 'Salinidad Potencial (SP)',
          formula: 'SP = [Cl^-] + \\frac{1}{2}[SO_4^{2-}]',
          variables: [{ symbol: 'Cl^-, SO_4^{2-}', meaning: 'Concentración de aniones', unit: 'mEq/L' }],
        },
        {
          label: 'RAS Corregido (Suárez, 1981)',
          formula: 'RAS^\\circ = \\frac{Na^+}{\\sqrt{\\frac{Ca^\\circ + Mg^{2+}}{2}}}',
          variables: [
            { symbol: 'Ca^\\circ', meaning: 'Calcio en equilibrio interpolado de la tabla de Suárez con HCO₃⁻/Ca²⁺ y CEa', unit: 'mEq/L' },
          ],
        },
        {
          label: 'Carbonato de Sodio Residual (CSR — Eaton, 1954)',
          formula: 'CSR = (CO_3^{2-} + HCO_3^-) - (Ca^{2+} + Mg^{2+})',
          variables: [{ symbol: 'CSR', meaning: 'Exceso alcalino de carbonatos sobre alcalinotérreos', unit: 'mEq/L' }],
        },
        {
          label: 'Índice de Saturación de Langelier (ISL)',
          formula: 'ISL = pH_a - pH_c \\quad ; \\quad pH_c = (pK_2 - pK_c) + pCa + p(Alk)',
          variables: [
            { symbol: 'pK_2 - pK_c', meaning: 'Se busca con (Ca + Mg + Na) en tabla Langelier', unit: 'mEq/L' },
            { symbol: 'pCa', meaning: 'Se busca con Ca', unit: 'mEq/L' },
            { symbol: 'p(Alk)', meaning: 'Se busca con (CO₃ + HCO₃)', unit: 'mEq/L' },
          ],
        },
      ],
      thresholds: [
        { label: 'SP (Salinidad Potencial)', range: '<3 Buena | 3–15 Condic. | >15 No recom.', meaning: 'Mide persistencia de sales muy solubles al secarse el suelo.', status: 'alerta' },
        { label: 'CSR (Eaton — Corregido)', range: '<0 Ninguno | 0–1.25 Bajo | 1.25–2.5 Medio | >2.5 Alto', meaning: 'Valores negativos indican exceso de Ca+Mg (sin peligro de CSR).', status: 'optimo' },
        { label: 'ISL (Langelier)', range: '±0.5 Equilibrada | >0 Incrustante | <0 Corrosiva', meaning: 'Predice taponamiento químico de CaCO₃ en goteros.', status: 'alerta' },
      ],
      commonPitfall: {
        title: 'Interpretar un CSR negativo como "peligro alto"',
        explanation: 'Un error tipográfico en una diapositiva escribió ">0 (valores negativos)". Si Ca + Mg supera a CO₃ + HCO₃, el CSR es negativo (<0) y NO existe peligro de carbonato de sodio residual.',
        howToAvoid: 'Verifica el signo: CSR < 0 significa que hay suficiente Ca y Mg para neutralizar todos los bicarbonatos y aún sobran.',
      },
      workedExample: {
        title: 'Caso Resuelto del Curso: Interpretación Completa de Agua de Pozo',
        statement: 'Agua de pozo: pH=7.55, CE=3.80 dS/m, Ca=12.3, Mg=7.58, K=0.07, Na=19.78, NO₃=2.47, CO₃=0.0, HCO₃=7.70, SO₄=2.34, Cl=27.20 mEq/L, B=0.41 mg/L.',
        steps: [
          { step: 'Balance iónico', calculation: 'Σcat = 12.3+7.58+0.07+19.78 vs Σan = 2.47+0+7.70+2.34+27.20', result: '39.73 ≈ 39.71 mEq/L (Confiable)' },
          { step: 'RAS clásico', formula: 'RAS = 19.78 / \\sqrt{(12.3+7.58)/2}', calculation: '19.78 / 3.1528', result: '6.27' },
          { step: 'SP (Salinidad Potencial)', formula: 'SP = 27.20 + 0.5(2.34)', calculation: '27.20 + 1.17', result: '28.37 mEq/L (No recomendable >15)' },
          { step: 'RAS° (Suárez)', calculation: 'HCO₃/Ca = 7.70/12.3 = 0.63; CE = 3.8 → Ca° ≈ 2.95 (celda) / 3.38 (bilineal)', result: 'RAS° ≈ 8.45–8.62 (sin problema de infiltración por CE=3.8)' },
          { step: 'CSR (Eaton)', formula: 'CSR = (0 + 7.70) - (12.3 + 7.58)', calculation: '7.70 - 19.88', result: '-12.18 mEq/L (Ningún peligro)' },
        ],
        conclusion: 'Restricción SEVERA por salinidad (CE=3.80) y cloruros (27.2 mEq/L), NINGUNA restricción de infiltración (alta CE flocula), Boro sin riesgo (0.41) y CSR sin peligro (-12.18).',
      },
      debugNote: {
        title: 'Nota de Depuración #4: Tabla CSR de Eaton (< 0 = Ningún peligro)',
        slideText: 'La diapositiva de Calidad de Agua escribió "> 0 (valores negativos)" para la clase sin peligro.',
        correction: 'Los valores negativos corresponden estrictamente a CSR < 0. IrrigaStudio (`waterQuality.ts`) clasifica CSR < 0 como "Ningún peligro (<0)" en verde.',
      },
      quickTableKey: 'suarez',
      microChecks: [
        {
          id: 'u1-l6-q1',
          question: 'En el agua de pozo del curso (CSR = -12.18 mEq/L, SP = 28.37 mEq/L), ¿cuál es el diagnóstico correcto?',
          options: [
            'Alto peligro de CSR y excelente SP',
            'Ningún peligro de CSR (<0), pero SP no recomendable (>15 mEq/L)',
            'Tanto CSR como SP están en rango óptimo',
            'El análisis es inválido por error de balance iónico',
          ],
          correctIndex: 1,
          explanation: 'CSR = -12.18 < 0 implica ausencia total de carbonato residual, mientras que SP = 28.37 > 15 mEq/L alerta sobre alta persistencia de cloruros y sulfatos.',
        },
      ],
    },
  ],
};
