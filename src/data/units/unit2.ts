import type { StudyUnit } from '../../types/irrigation';

export const UNIT_2: StudyUnit = {
  id: 'II',
  code: 'Unidad II',
  title: 'Control de Salinidad, Métodos de Riego, Emisores y Uniformidad',
  shortTitle: 'Salinidad, Métodos & Emisores',
  weeks: 'Semanas 5–9',
  outcome:
    'Calcula fracciones de lavado, mezclas de agua y acidificación; selecciona el método de riego adecuado y evalúa uniformidad (CU) y bulbo húmedo en campo.',
  accent: 'suelo',
  associatedPractices: [
    'Práctica 2 (Sem. 5–6): Diseños y características de los sistemas de riego (Cuestionario 1)',
    'Práctica 3 / P4 (Sem. 7–9): Instalación y evaluación de sistemas localizados (emisores, CU, bulbo)',
  ],
  lessons: [
    {
      id: 'u2-l1',
      moduleId: 'II',
      order: 1,
      title: 'Extracción Radicular y Fracción de Lavado (FL)',
      subtitle: 'Patrones 40-30-20-10 vs. 65-30-5 y cálculo de FL en gravedad vs. RLAF',
      durationMin: 7,
      coreIdea: [
        'Las raíces no extraen agua de forma uniforme en profundidad. En riego por gravedad el patrón típico es 40% (1er cuarto), 30% (2do), 20% (3ro) y 10% (4to). En riego localizado de alta frecuencia (goteo), la extracción se concentra arriba: ~65% estrato superior, 30% intermedio y 5% inferior.',
        'La Fracción de Lavado (FL) es la proporción adicional de agua que debe aplicarse para desplazar las sales por debajo de la zona radicular y mantener una salinidad objetivo (CEe) tolerable para el cultivo.',
        'Una vez obtenida FL, la lámina total ajustada para cubrir consumo + lavado es LA = ETc / (1 − FL). Si FL supera ~40%, el volumen resulta impráctico y amenaza el drenaje.',
      ],
      formulas: [
        {
          label: 'Fracción de Lavado — Superficie / Aspersión (Rhoades, 1976 / FAO-29)',
          formula: 'FL = \\frac{CE_a}{5\\,CE_e - CE_a}',
          variables: [
            { symbol: 'CE_a', meaning: 'Conductividad eléctrica del agua de riego', unit: 'dS/m' },
            { symbol: 'CE_e', meaning: 'Salinidad objetivo del extracto de saturación (100% o 90% rendimiento)', unit: 'dS/m' },
          ],
        },
        {
          label: 'Fracción de Lavado — Riego Localizado / Goteo (RLAF, corregida)',
          formula: 'FL = \\frac{CE_a}{2\\,\\max(CE_e)} \\quad ; \\quad L_A = \\frac{ET_c}{1 - FL}',
          variables: [
            { symbol: '\\max(CE_e)', meaning: 'Salinidad del extracto al 0% de rendimiento (CEe_0_max)', unit: 'dS/m' },
            { symbol: 'L_A', meaning: 'Lámina de riego ajustada incluyendo lavado', unit: 'mm' },
          ],
        },
      ],
      thresholds: [
        { label: 'FL ≤ 20%', range: 'Lavado manejable', meaning: 'Integrable en la programación normal sin estrés de drenaje.', status: 'optimo' },
        { label: 'FL 20% – 40%', range: 'Lavado alto', meaning: 'Exige drenaje interno adecuado y control de napa freática.', status: 'alerta' },
        { label: 'FL > 40%', range: 'Impráctico', meaning: 'Riesgo de anegamiento: aceptar 90% rendimiento, mezclar agua o cambiar cultivo.', status: 'critico' },
      ],
      commonPitfall: {
        title: 'Usar CEe(100%) en vez de max(CEe) en la fórmula de goteo',
        explanation: 'En goteo de alta frecuencia el lavado ocurre en el borde del bulbo; usar el umbral del 100% sobreestima drásticamente FL (por ej. 94% en lugar de 16%).',
        howToAvoid: 'Usa siempre max(CEe) (salinidad al 0% de rendimiento) de la tabla FAO-29 en el denominador 2·max(CEe).',
      },
      workedExample: {
        title: 'Problema Resuelto: Lavado en Maíz por Surcos',
        statement: 'CEa = 3.2 dS/m, ETc = 600 mm. En maíz: CEe(100%) = 1.7 dS/m y CEe(90%) = 2.5 dS/m.',
        steps: [
          { step: 'Meta 100% rendimiento', formula: 'FL = 3.2 / (5\\times 1.7 - 3.2)', calculation: '3.2 / 5.3', result: 'FL = 60.38% → LA = 1,514 mm (impráctico)' },
          { step: 'Meta 90% rendimiento', formula: 'FL = 3.2 / (5\\times 2.5 - 3.2)', calculation: '3.2 / 9.3', result: 'FL = 34.41% → LA = 914.6 mm (manejable)' },
        ],
        conclusion: 'Aceptar una ligera merma del 10% en rendimiento ahorra ~600 mm de agua y evita problemas severos de anegamiento.',
      },
      debugNote: {
        title: 'Nota de Depuración #2: FL en Riego por Goteo (max(CEe))',
        slideText: 'La diapositiva anotaba FL = CEa / (2·CEe) sin aclarar que corresponde al máximo CEe.',
        correction: 'Según Rhoades / FAO-29, en RLAF el denominador es 2·max(CEe) (salinidad al 0% de rendimiento). El motor `salinityControl.ts` usa `CEe_0_max` por defecto con switch educativo opcional.',
      },
      quickTableKey: 'tolerancia',
      microChecks: [
        {
          id: 'u2-l1-q1',
          question: 'En riego por goteo de alta frecuencia, ¿aproximadamente qué porcentaje del agua extrae el cultivo en el estrato radicular superior?',
          options: ['25%', '40%', '~65%', '95%'],
          correctIndex: 2,
          explanation: 'En goteo el patrón es ~65% superior, 30% intermedio y 5% inferior (frente al 40-30-20-10 del riego por gravedad).',
        },
      ],
    },
    {
      id: 'u2-l2',
      moduleId: 'II',
      order: 2,
      title: 'Mezcla de Aguas para Riego (CEm y Recálculo de RAS)',
      subtitle: 'Aprovechamiento de aguas marginales mediante dilución controlada',
      durationMin: 6,
      coreIdea: [
        'Cuando se dispone de un agua superficial de buena calidad (canal) y un agua subterránea salina/sódica (pozo), mezclarlas en proporción controlada permite ampliar la frontera agrícola sin sobrepasar el umbral salino del cultivo.',
        'Bajo la relación de equilibrio de Maas & Hoffman (1976) para FL ≈ 15%, la salinidad objetivo del agua mezclada es CEm = CEe / 1.5.',
        'No basta con verificar CEm: siempre se deben recalcular linealmente todos los iones de la mezcla (Ca, Mg, Na, Cl, B) y verificar el nuevo RAS_mezcla, que suele caer drásticamente.',
      ],
      formulas: [
        {
          label: 'Balance de mezcla de 2 fuentes y meta Maas & Hoffman',
          formula: 'CE_m = CE_{a1}\\,P_1 + CE_{a2}\\,P_2 \\quad ; \\quad P_1 + P_2 = 1 \\quad ; \\quad CE_{m,obj} = \\frac{CE_e}{1.5}',
          variables: [
            { symbol: 'P_1, P_2', meaning: 'Fracciones volumétricas de Agua 1 y Agua 2 (suman 1)', unit: 'fracción' },
            { symbol: 'CE_m', meaning: 'Conductividad eléctrica resultante de la mezcla', unit: 'dS/m' },
          ],
        },
      ],
      commonPitfall: {
        title: 'Calcular el RAS de la mezcla como promedio ponderado de RAS₁ y RAS₂',
        explanation: 'El RAS NO es lineal porque contiene una raíz cuadrada en el denominador (√((Ca+Mg)/2)). Promediar RAS₁ y RAS₂ da un valor incorrecto.',
        howToAvoid: 'Mezcla primero cada ion linealmente (Ca_m, Mg_m, Na_m) y recién entonces aplica la fórmula del RAS con los iones mezclados.',
      },
      workedExample: {
        title: 'Problema Resuelto: Mezcla Canal + Pozo para Maíz (90% rendimiento)',
        statement: 'Agua superficial A1 (CE=0.35, RAS=0.44) + Agua subterránea A2 (CE=3.90, RAS=18.8, B=4.2 mg/L). Cultivo maíz al 90% (CEe = 2.5 dS/m, ETc = 600 mm).',
        steps: [
          { step: 'CEm objetivo (Maas & Hoffman)', formula: 'CE_m = 2.5 / 1.5', calculation: '2.5 / 1.5', result: '1.667 dS/m (1.66 en clase)' },
          { step: 'Despeje de proporciones', formula: 'P_2 = (1.667 - 0.35)/(3.90 - 0.35)', calculation: '1.317 / 3.55', result: 'P2 = 37.1% pozo | P1 = 62.9% canal' },
          { step: 'Recálculo de iones y RAS_mezcla', calculation: 'Ca=2.66, Mg=1.52, Na=12.42 mEq/L', result: 'RAS_mezcla = 8.55–8.59 (bajó desde 18.8!)' },
        ],
        conclusion: 'Se aprovecha ~37% del agua salina de pozo, reduciendo el RAS de 18.8 a 8.55 y manteniendo FL ≈ 15.3% (LA = 708.6 mm).',
      },
      microChecks: [
        {
          id: 'u2-l2-q1',
          question: '¿Cómo se debe calcular correctamente el RAS resultante de mezclar dos aguas?',
          options: [
            'Promediando RAS₁·P₁ + RAS₂·P₂ directamente',
            'Recalculando primero Ca_m, Mg_m y Na_m por mezcla lineal y luego aplicando la fórmula del RAS',
            'Tomando siempre el RAS mayor por seguridad',
            'Dividiendo CEm entre 1.5',
          ],
          correctIndex: 1,
          explanation: 'Porque el RAS es una función no lineal de Ca, Mg y Na; los iones se mezclan linealmente y el RAS se recalcula con las nuevas concentraciones.',
        },
      ],
    },
    {
      id: 'u2-l3',
      moduleId: 'II',
      order: 3,
      title: 'Neutralización de Bicarbonatos (Ácidos) y Control de Obturaciones',
      subtitle: 'Acidificación segura de aguas incrustantes y los 3 tipos de obturación en RLAF',
      durationMin: 8,
      coreIdea: [
        'En RLAF los emisores poseen pasajes milimétricos vulnerables a tres tipos de obturación: Física (arenas/limos, coloides o sifonamiento externo), Química (precipitación de CaCO₃/CaSO₄ y oxidación de Fe/Mn) y Biológica (algas, bacterias ferrosas cuando Fe > 0.4 ppm y geles manganosos cuando Mn > 0.1 ppm).',
        'Para prevenir la precipitación de carbonatos se acidifica el agua: 1 mEq/L de ácido neutraliza 1 mEq/L de HCO₃⁻. La regla de seguridad es neutralizar ~70% o dejar siempre al menos 0.5 mEq/L de reserva alcalina; remover >85–90% destruye el tampón y desploma el pH a ~4.',
        'Para el hierro disuelto (Fe), la aireación mecánica o la cloración con hipoclorito oxida el Fe²⁺ antes del filtro según la relación ppm Cl₂ = 0.65 × ppm Fe.',
      ],
      formulas: [
        {
          label: 'Dosis de ácido comercial para neutralizar bicarbonatos',
          formula: '\\text{Dosis (L)} = \\frac{[HCO_3^-]\\text{ (mEq/L)} \\times f_{neut} \\times V\\text{ (m}^3\\text{)} \\times PE\\text{ (mg/mEq)}}{\\rho\\text{ (kg/L)} \\times (\\text{pureza}/100) \\times 1000}',
          variables: [
            { symbol: 'f_{neut}', meaning: 'Fracción a neutralizar (típico 0.70; alerta si >0.85)', unit: 'fracción' },
            { symbol: 'PE', meaning: 'Peso equivalente efectivo: HNO₃=63, H₂SO₄=49, HCl=36.5, H₃PO₄=98.0', unit: 'mg/mEq' },
            { symbol: '\\rho', meaning: 'Densidad del ácido comercial', unit: 'kg/L' },
          ],
        },
        {
          label: 'Cloración preventiva para oxidación de Hierro (Fe)',
          formula: '\\text{ppm }Cl_2 = 0.65 \\times \\text{ppm }Fe',
          variables: [{ symbol: 'Fe', meaning: 'Hierro disuelto en el agua', unit: 'ppm' }],
        },
      ],
      thresholds: [
        { label: 'Reserva Alcalina Segura', range: 'HCO₃⁻ residual ≥ 0.5 mEq/L', meaning: 'Mantiene poder tampón evitando pH < 5.5 corrosivo.', status: 'optimo' },
        { label: 'Neutralización Excesiva', range: 'f_neut > 85% o res < 0.5', meaning: 'PELIGRO: desplome súbito del pH hacia ~4.', status: 'critico' },
        { label: 'Riesgo Biológico Fe / Mn', range: 'Fe > 0.4 ppm | Mn > 0.1 ppm', meaning: 'Bacterias ferrosas y geles manganosos → clorar antes de filtrar.', status: 'alerta' },
        { label: 'Filtración Física Fina', range: 'Abertura ≤ 1/10 Ø emisor', meaning: 'Previene acumulación de coloides; válvulas ventosa evitan sifonamiento.', status: 'optimo' },
      ],
      commonPitfall: {
        title: 'Usar PE = 32.6 mg/mEq para Ácido Fosfórico (H₃PO₄)',
        explanation: '32.6 corresponde a disociar los 3 protones del H₃PO₄, lo que solo ocurre a pH > 12. Al pH del agua de riego (6.0–7.0), solo se disocia el primer protón (pKa1 = 2.15, pKa2 = 7.20), por lo que su PE efectivo es ~98 mg/mEq.',
        howToAvoid: 'Usa siempre PE = 98.0 mg/mEq para H₃PO₄ y recuerda siempre añadir ÁCIDO SOBRE AGUA, jamás agua sobre ácido.',
      },
      debugNote: {
        title: 'Nota de Depuración #1: Peso Equivalente Efectivo del H₃PO₄ (98 vs. 32.6)',
        slideText: 'Las diapositivas de Control de Salinidad mostraban PE = 32.6 (tabla) y 32.3 (ejercicio Carmenere) para el H₃PO₄.',
        correction: 'Usar 32.6 subestima la dosis real a 1/3 (55.9 L en vez de 168.1 L para el viñedo Carmenere). `salinityControl.ts` usa PE = 98.0 por defecto con switch comparativo opcional.',
      },
      quickTableKey: 'fertilizantes',
      microChecks: [
        {
          id: 'u2-l3-q1',
          question: '¿Por qué es peligroso neutralizar el 95% de los bicarbonatos del agua de riego?',
          options: [
            'Porque precipita el nitrógeno atmosférico',
            'Porque se agota el poder tampón (<0.5 mEq/L) y el pH puede desplomarse bruscamente hacia ~4',
            'Porque aumenta el diámetro de paso de los goteros',
            'Porque reduce la solubilidad de la urea a cero',
          ],
          correctIndex: 1,
          explanation: 'El sistema bicarbonato amortigua el pH; al agotarlo por debajo de 0.5 mEq/L, una mínima adición de ácido desploma el pH dañando raíces y red.',
        },
      ],
    },
    {
      id: 'u2-l4',
      moduleId: 'II',
      order: 4,
      title: 'Selección y Comparación de Métodos de Riego (Cuestionario 1)',
      subtitle: 'Matriz operativa Surcos, Melgas, Aspersión y Goteo + 4 casos clínicos de campo',
      durationMin: 7,
      coreIdea: [
        'No existe un "mejor método absoluto" de riego para el Perú: la elección óptima integra suelo (textura y profundidad), pendiente, disponibilidad/calidad de agua, costo energético, tipo de cultivo y rentabilidad.',
        'Reemplazar un método tradicional por uno tecnificado busca elevar la eficiencia de aplicación, la uniformidad, la productividad por m³ de agua y la sostenibilidad del suelo.',
        'Los métodos presurizados superan las limitaciones de pendiente y alta permeabilidad donde la gravedad causa erosión o percolación masiva.',
      ],
      keyPoints: [
        { title: 'Surcos (gravedad)', detail: 'Inversión baja, mano de obra alta, energía nula, pendiente máx. ~2–3% (en contorno algo más).' },
        { title: 'Melgas (gravedad)', detail: 'Inversión baja–media (nivelación), mano de obra media–alta, energía nula, pendiente máx. ~0.5–2% y 0% transversal.' },
        { title: 'Aspersión (2–4 bar)', detail: 'Inversión media–alta, mano de obra media–baja, energía alta, pendiente hasta 15–20% (suelos ondulados, cultivos densos).' },
        { title: 'Goteo / RLAF (1–2 bar)', detail: 'Inversión alta, mano de obra baja, energía media, pendiente casi sin límite usando emisores autocompensantes.' },
      ],
      workedExample: {
        title: 'Los 4 Casos Clínicos del Cuestionario 1',
        statement: 'Selecciona y justifica el método más adecuado para cada escenario real del curso.',
        steps: [
          { step: 'Caso A: 10 ha, 1 m prof., arcilloso (0–30) / Fr-Ar (30–100), S=2%, Palto (5 ha) + Naranja (5 ha), agua canal', calculation: 'Palto muy sensible a Phytophthora/anoxia en suelo arcilloso', result: 'Goteo o microaspersión con prefiltrado y caudales bajos por sectores.' },
          { step: 'Caso B: 80 cm prof., Franco Arenoso, S=0.5%, Papa, agua de pozo a 40 m', calculation: 'Alto costo energético de bombeo desde 40 m + suelo muy permeable', result: 'Goteo (prioritario por eficiencia energética e hídrica).' },
          { step: 'Caso C: 40 cm (superficial), Fr-Ar-Ar, S=1.5%, Alfalfa, agua de reservorio', calculation: 'Cultivo forrajero denso de cobertura total en suelo somero', result: 'Aspersión (riegos frecuentes y láminas ligeras uniformes).' },
          { step: 'Caso D: 40 cm, arcilloso, Maíz, pendiente 10%, agua de precipitaciones', calculation: 'Secano en ladera pronunciada (alto riesgo de erosión)', result: 'Conservación de suelos / surcos en contorno y cosecha de agua (si se suplementa: aspersión o goteo PC).' },
        ],
        conclusion: 'Cada variable limitante (bombeo profundo, arcilla+palto, cobertura densa o pendiente 10%) define el método ganador.',
      },
      commonPitfall: {
        title: 'Proponer riego por surcos en suelos arenosos con bombeo de pozo profundo',
        explanation: 'Bombear agua desde 40 m cuesta mucha energía; perder 40–50% por percolación profunda en un suelo franco arenoso hace inviable económicamente el cultivo.',
        howToAvoid: 'Siempre que el agua sea cara (pozo) o el suelo muy permeable, prioriza sistemas presurizados de alta eficiencia (goteo).',
      },
      modernBridge: {
        title: 'Eficiencia energética del bombeo (kWh/m³)',
        content: 'En pozos y sistemas presurizados el costo eléctrico domina el presupuesto operativo. Optimizar la altura dinámica total (ADT), la curva de bomba y usar variadores de frecuencia (VFD) reduce drásticamente los kWh/m³.',
        tools: ['Variadores de frecuencia (VFD)', 'Auditoría kWh/m³', 'Riego solar fotovoltaico'],
      },
      microChecks: [
        {
          id: 'u2-l4-q1',
          question: 'En el Caso C (suelo superficial de 40 cm, alfalfa de cobertura densa y agua de reservorio), ¿qué método recomienda el curso?',
          options: ['Melgas largas con láminas pesadas', 'Aspersión con láminas ligeras y frecuentes', 'Inundación continua', 'Surcos profundos de 200 m'],
          correctIndex: 1,
          explanation: 'La aspersión cubre uniformemente un cultivo denso como la alfalfa aplicando láminas ligeras acordes a los 40 cm de profundidad.',
        },
      ],
    },
    {
      id: 'u2-l5',
      moduleId: 'II',
      order: 5,
      title: 'Hidráulica de Emisores (Q = K·hˣ) y Fichas Comerciales',
      subtitle: 'Exponente de descarga x (Pizarro 1996), sensibilidad a presión y clasificación de emisores',
      durationMin: 6,
      coreIdea: [
        'Todo emisor de riego localizado obedece la ecuación potencial Q = K·hˣ, donde el exponente de descarga x determina cuán sensible es su caudal ante variaciones de presión en el lateral.',
        'Cuanto menor es x, más insensible es el emisor a desniveles y pérdidas de carga: un emisor laminar (x = 1.0) varía 1:1 con la presión, un turbulento (x = 0.5) varía con la raíz cuadrada, y un autocompensante ideal (x = 0) mantiene caudal constante dentro de su rango operativo.',
        'Los emisores se clasifican en Bajo Caudal (<16 L/h: goteros integrados, sobrelínea, interlínea, autocompensantes, cintas) y Alto Caudal (16–150 L/h: microaspersores, difusores, aspersores).',
      ],
      formulas: [
        {
          label: 'Ecuación característica del emisor',
          formula: 'Q = K \\cdot h^x',
          variables: [
            { symbol: 'Q', meaning: 'Caudal de descarga del emisor', unit: 'L/h' },
            { symbol: 'K', meaning: 'Coeficiente geométrico de descarga', unit: 'L/(h·mˣ)' },
            { symbol: 'h', meaning: 'Presión de operación a la entrada del emisor', unit: 'm o bar' },
            { symbol: 'x', meaning: 'Exponente de descarga (0 = autocompensante ideal, 0.5 = turbulento, 1 = laminar)', unit: 'adim.' },
          ],
        },
      ],
      keyPoints: [
        { title: 'Fichas reales vistas en el curso', detail: 'Streamline X (cinta turbulenta, x = 0.45–0.48, filtración 130 µm / 120 mesh) | Unyram (integrado autocompensante x = 0, 0.5–4.0 bar, 0.7–3.5 L/h) | Katif (sobrelínea autocompensante 2.3, 3.8, 8.4 L/h) | Microaspersor Modular (35–300 L/h con código de colores).' },
      ],
      thresholds: [
        { label: 'Autocompensante (PC)', range: 'x = 0.0 – 0.4', meaning: 'Mínima variación de caudal; indispensable en laderas o laterales largos.', status: 'optimo' },
        { label: 'Turbulento / Laberinto', range: 'x ≈ 0.5', meaning: 'Estándar en terreno plano; admite Δh ≤ 20% para ΔQ ≤ 10%.', status: 'optimo' },
        { label: 'Helicoidal / Microtubos / Laminar', range: 'x = 0.65 – 1.0', meaning: 'Muy sensible a cambios de presión y temperatura del agua.', status: 'alerta' },
      ],
      commonPitfall: {
        title: 'Suponer que un emisor turbulento (x = 0.5) cambia 20% su caudal si la presión sube 20%',
        explanation: 'Con x = 0.5, un aumento de presión de +20% (1.2×) produce solo √1.2 − 1 = +9.54% de variación de caudal.',
        howToAvoid: 'Aplica siempre ΔQ(%) = [(h₂/h₁)ˣ − 1] × 100.',
      },
      quickTableKey: 'emisores',
      microChecks: [
        {
          id: 'u2-l5-q1',
          question: '¿Qué valor de exponente x corresponde a un emisor teóricamente perfectamente autocompensante (ej. Unyram en su rango de presión)?',
          options: ['x = 1.0', 'x = 0.5', 'x = 0.0', 'x = -0.5'],
          correctIndex: 2,
          explanation: 'Cuando x = 0, h⁰ = 1 y Q = K constante, independiente de las variaciones de presión dentro del rango de compensación.',
        },
      ],
    },
    {
      id: 'u2-l6',
      moduleId: 'II',
      order: 6,
      title: 'Evaluación de Uniformidad (CU, DE, CV%) y Bulbo Húmedo',
      subtitle: 'Muestreo en 16/32 puntos (Práctica 4), modelos empíricos de Dh y validación por calicata',
      durationMin: 9,
      coreIdea: [
        'La uniformidad de emisión en campo se evalúa aforando 4 laterales (inicio, 1/3, 2/3 y final del subsector) × 4 goteros por lateral = 16 puntos (o 32 puntos en lotes grandes). El Coeficiente de Uniformidad (CU) compara la media del 25% más bajo contra la media global.',
        'Complementariamente se calculan la Desviación Estándar (DE), el Coeficiente de Variación (CV%) y la desviación frente al caudal nominal del fabricante (como en el caso Dripnet 2.0 L/h donde Q_prom cayó a 1.61 L/h).',
        'El bulbo de humedecimiento (diámetro Dh y profundidad p) depende de textura, estratificación, caudal y tiempo de riego. Puede estimarse con Keller (1978), Karmeli–Peri–Todes o Zazueta (1992), pero se valida siempre en campo mediante calicata buscando que 0.9·pr < p < 1.2·pr.',
      ],
      formulas: [
        {
          label: 'Coeficiente de Uniformidad (CU) y Estadística',
          formula: 'CU(\\%) = \\frac{\\bar{Q}_{25\\%\\text{ bajos}}}{\\bar{Q}_{100\\%}} \\times 100 \\quad ; \\quad DE = \\sqrt{\\frac{\\sum (Q_i - \\mu)^2}{N}} \\quad ; \\quad CV(\\%) = \\frac{DE}{\\mu}\\times 100',
          variables: [
            { symbol: '\\bar{Q}_{25\\%}', meaning: 'Caudal promedio de la cuarta parte de emisores con menor descarga', unit: 'L/h' },
            { symbol: 'CV', meaning: 'Coeficiente de variación (≤10% homogéneo, 10–20% moderado, ≥20% heterogéneo)', unit: '%' },
          ],
        },
        {
          label: 'Diámetro de bulbo húmedo — Karmeli–Peri–Todes y Zazueta (1992)',
          formula: 'd_{KPT} = a + b\\,q \\quad ; \\quad d_{Zaz} = 0.01\\left(\\frac{q\\cdot r}{I}\\right)^{1/3} \\quad ; \\quad 0.9\\,p_r < p < 1.2\\,p_r',
          variables: [
            { symbol: 'q', meaning: 'Caudal del emisor', unit: 'L/h' },
            { symbol: 'r,\\,p_r', meaning: 'Profundidad efectiva radicular', unit: 'm' },
            { symbol: 'I', meaning: 'Infiltración básica del suelo', unit: 'm/s' },
          ],
        },
      ],
      thresholds: [
        { label: 'CU Excelente', range: '90 – 100%', meaning: 'Sistema recién instalado o con mantenimiento óptimo.', status: 'optimo' },
        { label: 'CU Bueno', range: '80 – 90%', meaning: 'Desempeño operativo aceptable en sistemas en uso.', status: 'optimo' },
        { label: 'CU Aceptable', range: '70 – 80%', meaning: 'Requiere limpieza química/física y revisión de presiones.', status: 'alerta' },
        { label: 'CU Inaceptable', range: '< 70%', meaning: 'Falla severa de uniformidad; intervención urgente.', status: 'critico' },
      ],
      commonPitfall: {
        title: 'Celebrar un CU = 85% sin comparar Q_prom contra Q_nominal',
        explanation: 'En el caso real de 32 goteros Dripnet (2.0 L/h nominal), CU dio 85% ("Bueno"), pero Q_prom fue 1.61 L/h (-19% bajo nominal), indicando baja presión en la válvula o taponamiento generalizado.',
        howToAvoid: 'Reporta siempre CU, CV% y la desviación porcentual de Q_prom respecto al caudal nominal del emisor.',
      },
      workedExample: {
        title: 'Calicata en Campo — Naranja (pr = 1.10 m)',
        statement: 'Se aplica agua en incrementos de 4 L hasta 40 L y se miden Dh y p. Determina el volumen óptimo que cumpla 0.9·pr < p < 1.2·pr.',
        steps: [
          { step: 'Rango objetivo de profundidad p', formula: '0.9(1.10) < p < 1.2(1.10)', calculation: '0.99 m < p < 1.32 m', result: '0.99 – 1.32 m' },
          { step: 'Búsqueda en tabla de calicata', calculation: 'V=28 L → p=1.05 m (Dh=0.83 m); V=32 L → p=1.22 m (Dh=0.86 m); V=36 L → p=1.40 m (excede)', result: 'Se elige V = 32 L (p = 1.22 m, Dh = 0.86 m)' },
        ],
        conclusion: 'Con 32 L por emisor se moja toda la zona radicular sin percolación excesiva y se conoce el Dh real (0.86 m) para definir el traslape.',
      },
      visualizerId: 'wetting-bulb-cu',
      quickTableKey: 'emisores',
      microChecks: [
        {
          id: 'u2-l6-q1',
          question: 'Si un muestreo de 16 goteros arroja Q_prom = 1.00 L/h y el promedio de los 4 goteros más bajos es 0.905 L/h, ¿cuál es el CU y su categoría?',
          options: [
            'CU = 90.5% — Excelente',
            'CU = 75.0% — Aceptable',
            'CU = 82.0% — Bueno',
            'CU = 65.0% — Inaceptable',
          ],
          correctIndex: 0,
          explanation: 'CU = (0.905 / 1.00) × 100 = 90.5%, clasificado como Excelente (90–100%).',
        },
      ],
    },
  ],
};
