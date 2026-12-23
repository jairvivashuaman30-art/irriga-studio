import type { StudyUnit } from '../../types/irrigation';

export const UNIT_4: StudyUnit = {
  id: 'IV',
  code: 'Unidad IV',
  title: 'Necesidades Hídricas, Programación RLAF y Fertirriego',
  shortTitle: 'ETc, Programación & Fertirriego',
  weeks: 'Semanas 14–16',
  outcome:
    'Calcula ET₀, ETc, programación completa de riego localizado (Nn, Nt, Ps, TR, PSM, Fr) y diseña programas de fertirriego cuidando solubilidad, salinidad y compatibilidad en Tanques A/B/C.',
  accent: 'cultivo',
  associatedPractices: ['Práctica 8 (Sem. 15): Programación del riego en cultivos anuales y perennes'],
  lessons: [
    {
      id: 'u4-l1',
      moduleId: 'IV',
      order: 1,
      title: 'Fenología, Coeficiente de Cultivo (Kc) y Lisímetro de Drenaje',
      subtitle: 'Las 4 fases FAO-56, balance experimental de lisímetro y variables climáticas de la ET',
      durationMin: 6,
      coreIdea: [
        'La demanda hídrica del cultivo evoluciona con su fenología (crecimiento = aumento celular; desarrollo = sucesión de fases morfológicas, ej. Manual SENAMHI papa 171 días). FAO-56 divide el ciclo en 4 fases: Inicial (siembra–10% cobertura, Kc,ini), Desarrollo (10%–70/80%, ascenso lineal), Media estación (máxima cobertura y transpiración, Kc,med) y Última estación (maduración–cosecha, Kc,fin).',
        'La Evapotranspiración de Referencia (ET₀) representa el consumo de un pasto hipotético bien regado, denso, uniforme, de 0.12 m de altura y suelo a CC. Multiplicarla por Kc entrega la demanda del cultivo: ETc = Kc × ET₀.',
        'Experimentalmente, Kc se obtiene con un lisímetro de drenaje midiendo el balance hídrico exacto: ETc = R + P − D ± ΔSW (como en el ensayo de arroz La Molina de Neira et al., 2020: caja de 100×100×80 cm con capas drenantes de arena fina, gruesa, confitillo y grava).',
      ],
      formulas: [
        {
          label: 'Balance del lisímetro de drenaje y Evapotranspiración del Cultivo',
          formula: 'ET_c = R + P - D \\pm \\Delta SW \\quad ; \\quad K_c = \\frac{ET_c}{ET_0} \\quad ; \\quad ET_c = K_c \\times ET_0',
          variables: [
            { symbol: 'R,\\,P', meaning: 'Riego y precipitación ingresados al lisímetro', unit: 'mm' },
            { symbol: 'D', meaning: 'Agua drenada recolectada en el fondo', unit: 'mm' },
            { symbol: '\\Delta SW', meaning: 'Variación del almacenamiento de humedad en el perfil', unit: 'mm' },
          ],
        },
      ],
      commonPitfall: {
        title: 'Creer que el viento "enfría y reduce" la evapotranspiración',
        explanation: 'Una errata en una diapositiva indicaba que el viento enfría la superficie y disminuye la evaporación. Físicamente ocurre exactamente lo contrario.',
        howToAvoid: 'Recuerda que el viento barre la capa límite de vapor saturado alrededor de la hoja, aumentando el gradiente de vapor y ELEVANDO la ET (término aerodinámico de Penman–Monteith).',
      },
      debugNote: {
        title: 'Nota de Depuración: Efecto del viento sobre la Evapotranspiración',
        slideText: 'La diapositiva de Necesidades Hídricas afirmaba que el viento "enfría la superficie y disminuye la evaporación".',
        correction: 'Al revés: el viento remueve la capa límite húmeda y AUMENTA la evapotranspiración, especialmente en climas áridos (comprobable en el motor `cropWater.ts` con Penman–Monteith FAO-56).',
      },
      modernBridge: {
        title: 'Coeficiente de cultivo dual (Kc = Kcb + Ke) y teledetección NDVI',
        content: 'En frutales con riego localizado y cobertura parcial, separar la evaporación del suelo húmedo (Ke) de la transpiración del dosel (Kcb) y calibrarlo con imágenes satelitales NDVI permite ajustar el riego semana a semana.',
        tools: ['Kc dual FAO-56 (Kcb + Ke)', 'Imágenes satelitales Sentinel-2 (NDVI)', 'Estaciones meteorológicas automáticas'],
      },
      quickTableKey: 'kc_p',
      microChecks: [
        {
          id: 'u4-l1-q1',
          question: '¿Cómo influye un incremento en la velocidad del viento (u₂) sobre la ET₀ en un clima árido costero?',
          options: [
            'La disminuye porque enfría las hojas',
            'La aumenta porque remueve la capa límite de vapor saturado',
            'No tiene ningún efecto en la ecuación de Penman–Monteith',
            'La vuelve igual a cero',
          ],
          correctIndex: 1,
          explanation: 'El viento renueva el aire seco sobre la superficie evaporante, incrementando directamente el término aerodinámico y elevando ET₀.',
        },
      ],
    },
    {
      id: 'u4-l2',
      moduleId: 'IV',
      order: 2,
      title: 'Estimación de ET₀: Tanque Clase A, Penman–Monteith y Maíz Morado Lima',
      subtitle: 'Balance de evaporímetro FAO-24 (Kp Casos A/B), ecuación FAO-56 y demanda total de 408.27 mm',
      durationMin: 8,
      coreIdea: [
        'Existen dos métodos troncales para estimar ET₀ en el curso: el Tanque Evaporímetro Clase A (FAO-24) y la ecuación física de Penman–Monteith Modificado (FAO-56, implementada en CROPWAT 8.0 / CLIMWAT 2.0 y estaciones automáticas Davis Vantage Pro 2).',
        'El Tanque Clase A es una cubeta de hierro galvanizado calibre 22 de 120.7 cm de diámetro y 25.5 cm de altura, sobre tarima de madera a 15 cm del suelo (nivel de agua 5–7.5 cm bajo borde). Su evaporación Epan se corrige por Kp (Caso A rodeado de cultivo verde; Caso B rodeado de suelo desnudo/barbecho) según viento, distancia barlovento y HR.',
        'Integrando ET₀ mensual de Lima (La Molina) con los Kc por etapa fenológica se obtiene la demanda acumulada total del ciclo, como en el caso de Maíz Morado (164 días = 408.27 mm = 4,082.7 m³/ha).',
      ],
      formulas: [
        {
          label: 'Tanque Clase A (FAO-24) y Penman–Monteith Modificado (FAO-56)',
          formula: 'ET_0 = K_p \\times E_{pan} \\quad ; \\quad ET_0 = \\frac{0.408\\,\\Delta(R_n - G) + \\gamma\\frac{900}{T+273}u_2(e_s - e_a)}{\\Delta + \\gamma(1 + 0.34\\,u_2)}',
          variables: [
            { symbol: 'K_p', meaning: 'Coeficiente del tanque según entorno (Caso A/B), viento, distancia y HR', unit: 'adim.' },
            { symbol: 'R_n - G', meaning: 'Radiación neta menos flujo de calor del suelo', unit: 'MJ/m²/d' },
            { symbol: 'u_2', meaning: 'Velocidad del viento medida a 2 m de altura', unit: 'm/s' },
            { symbol: 'e_s - e_a', meaning: 'Déficit de presión de vapor (DPV)', unit: 'kPa' },
          ],
        },
      ],
      workedExample: {
        title: 'Caso Resuelto: Demanda Hídrica de Maíz Morado en Lima (La Molina)',
        statement: 'Siembra 1 de agosto, ciclo de 164 días en La Molina (12°05′S, 238 msnm, Pe = 0 mm).',
        steps: [
          { step: 'Emergencia–4 hojas (28 d, Kc=0.50, ET₀=1.87)', calculation: '28 × 0.50 × 1.87', result: '26.18 mm' },
          { step: 'Crec. inicial–10 hojas (35 d, Kc=0.80, ET₀=2.24)', calculation: '35 × 0.80 × 2.24', result: '62.72 mm' },
          { step: 'Crec. final–16 hojas (28 d, Kc=1.05, ET₀=2.80)', calculation: '28 × 1.05 × 2.80', result: '82.32 mm' },
          { step: 'Floración–fructificación (35 d, Kc=1.25, ET₀=3.12)', calculation: '35 × 1.25 × 3.12', result: '136.50 mm (pico: 3.90 mm/d)' },
          { step: 'Maduración (28 d, Kc=1.05, ET₀=3.42) + Cosecha (10 d, Kc=0)', calculation: '28 × 1.05 × 3.42 + 0', result: '100.55 mm → Total = 408.27 mm' },
        ],
        conclusion: 'La necesidad neta del ciclo es 408.27 mm (4,082.7 m³/ha) y el caudal de diseño se dimensiona para el pico de floración (3.90 mm/d).',
      },
      commonPitfall: {
        title: 'Olvidar sumar la lluvia o el nivel de reposición en el balance del Tanque Clase A',
        explanation: 'Si llovieron 21 mm entre dos lecturas (como el día 13 del ejemplo de 30 días), el agua sube en el tanque; si no se suma P_i a (H_inicial − H_siguiente), la evaporación saldrá negativa o subestimada.',
        howToAvoid: 'Usa siempre Eo_i = H_inicial (o reposición) + Lluvia_i − H_{i+1}.',
      },
      quickTableKey: 'tanqueA',
      microChecks: [
        {
          id: 'u4-l2-q1',
          question: 'En el ejemplo de Tanque Clase A del curso (10 m de hierba verde = Caso A, HR = 50% media, viento moderado), ¿cuál es el coeficiente Kp de FAO-24?',
          options: ['0.55', '0.70', '0.85', '1.00'],
          correctIndex: 1,
          explanation: 'En la tabla FAO-24 para Caso A, viento moderado (2–5 m/s), distancia 10 m y HR media (40–70%), Kp = 0.70.',
        },
      ],
    },
    {
      id: 'u4-l3',
      moduleId: 'IV',
      order: 3,
      title: 'Programación RLAF I: Kl (4 Métodos), Precipitación Efectiva y Nn',
      subtitle: 'Fracción de área sombreada (FAS), ecuaciones de localización y descuento de lluvia Pe',
      durationMin: 6,
      coreIdea: [
        'En frutales o árboles jóvenes bajo riego localizado solo se moja una fracción del suelo y la copa no cubre todo el terreno. El Coeficiente de Localización (Kl) reduce la ETc proporcionalmente a la Fracción de Área Sombreada (FAS). Si el cultivo es herbáceo o FAS > 70%, se adopta Kl = 1.0.',
        'La Precipitación Efectiva (Pe) descuenta la fracción aprovechable de la lluvia mensual (Pt) mediante los métodos USDA SCS o FAO fiable. En la Costa árida del Perú típicamente Pe = 0 y el aporte de napa Gw = 0.',
        'Restando Pe y Gw a la evapotranspiración localizada (ETc,loc = ET₀·Kc·Kl) se obtiene la Necesidad Neta diaria de riego (Nn).',
      ],
      formulas: [
        {
          label: 'Fracción de Área Sombreada (FAS) y los 4 métodos de Kl',
          formula: 'FAS = \\frac{\\pi d^2 / 4}{S_h \\times S_p} \\quad ; \\quad \\text{Aljbury}=1.34\\,FAS \\;|\\; \\text{Decroix}=0.1+FAS \\;|\\; \\text{Hoare}=FAS+0.5(1-FAS) \\;|\\; \\text{Keller}=FAS+0.15(1-FAS)',
          variables: [
            { symbol: 'd', meaning: 'Diámetro promedio de la copa sombreada al mediodía', unit: 'm' },
            { symbol: 'S_h \\times S_p', meaning: 'Marco de plantación por árbol', unit: 'm²' },
          ],
        },
        {
          label: 'Precipitación Efectiva (Pe) y Necesidad Neta (Nn)',
          formula: 'N_n = ET_0 \\cdot K_c \\cdot K_l - P_e - G_w',
          variables: [
            { symbol: 'P_e\\text{ (USDA SCS)}', meaning: 'Pt(125 − 0.2Pt)/125 si Pt<250; 125 + 0.1Pt si Pt≥250', unit: 'mm/mes' },
            { symbol: 'P_e\\text{ (FAO fiable)}', meaning: 'max(0, 0.6Pt − 10) si Pt≤70; 0.8Pt − 24 si Pt>70', unit: 'mm/mes' },
          ],
        },
      ],
      workedExample: {
        title: 'Ejemplo del Curso: Palto en 4° Año',
        statement: 'Copa d = 1.0 m (área = 0.785 m²), marco de plantación 5×3 = 15 m².',
        steps: [
          { step: 'Cálculo de FAS', formula: 'FAS = 0.7854 / 15', calculation: '0.0524', result: 'FAS = 5.2% (0.052)' },
          { step: 'Comparación de los 4 métodos Kl', calculation: 'Aljbury=0.07 | Decroix=0.15 | Hoare=0.53 | Keller=0.19', result: 'Promedio Decroix–Keller ≈ 0.17 (adoptado en clase)' },
        ],
        conclusion: 'Aplicar Kl evita sobrerregar árboles jóvenes con el consiguiente riesgo de Phytophthora en palto.',
      },
      commonPitfall: {
        title: 'Aplicar Kl < 1 en hortalizas densas o frutales adultos con >70% de sombra',
        explanation: 'Cuando el dosel supera el 70% de cobertura o es un cultivo herbáceo denso, la transpiración ya iguala a la cobertura total.',
        howToAvoid: 'Aplica siempre la regla de corte: si el cultivo es herbáceo o FAS > 0.70, fija Kl = 1.0.',
      },
      microChecks: [
        {
          id: 'u4-l3-q1',
          question: 'Según el método FAO fiable, ¿cuál es la precipitación efectiva Pe si llueven Pt = 50 mm en un mes?',
          options: ['0 mm', '20 mm', '46 mm', '50 mm'],
          correctIndex: 1,
          explanation: 'Para Pt ≤ 70 mm, FAO fiable calcula Pe = 0.6(50) − 10 = 30 − 10 = 20 mm (mientras USDA SCS daría 46 mm).',
        },
      ],
    },
    {
      id: 'u4-l4',
      moduleId: 'IV',
      order: 4,
      title: 'Programación RLAF II: Ea, CU, Nt, Ps, TR, PSM y Frecuencia (Fr)',
      subtitle: 'Cálculo dimensionalmente limpio de precipitación del sistema, tiempo de riego y frecuencia',
      durationMin: 8,
      coreIdea: [
        'Para pasar de Necesidades Netas (Nn) a Necesidades Totales o Brutas (Nt) se incorporan tanto la uniformidad hidráulica (CU) como el factor limitante de pérdidas K = max(1 − Ea, FL), donde Ea proviene de la tabla RLAF por clima, profundidad radicular y textura.',
        'La Precipitación del Sistema Ps (mm/h) se obtiene de forma independiente del área del sector dividiendo el caudal por hilera entre el área tributaria del gotero: Ps = (Qe·n_lat)/(Sl·Sg). Así, el Tiempo de Riego diario es directamente TR = Nt(mm/d)/Ps(mm/h).',
        'Finalmente, el Porcentaje de Suelo Mojado (PSM) acota el volumen real donde las raíces almacenan agua (LA_loc), y la Frecuencia de Riego Fr = ⌊LA_loc / Nn⌋ se redondea SIEMPRE al entero inferior para no entrar en déficit.',
      ],
      formulas: [
        {
          label: 'Necesidades Totales (Nt), Precipitación del Sistema (Ps) y Tiempo de Riego (TR)',
          formula: 'N_t = \\frac{N_n}{(1 - K)\\cdot CU} \\;;\\; K = \\max(1 - E_a,\\; FL) \\;;\\; P_s = \\frac{Q_e \\cdot n_{lat}}{S_l \\cdot S_g} \\;;\\; TR = \\frac{N_t\\text{ (mm/d)}}{P_s\\text{ (mm/h)}}',
          variables: [
            { symbol: 'Q_e,\\,n_{lat}', meaning: 'Caudal del emisor (L/h) y número de laterales por hilera', unit: 'L/h, unid.' },
            { symbol: 'S_l,\\,S_g', meaning: 'Distancia entre hileras y entre goteros', unit: 'm' },
            { symbol: 'Q_{sector}', meaning: 'Caudal total del sector (#goteros × Qe / 1000) para área A (ha)', unit: 'm³/h' },
          ],
        },
        {
          label: 'Porcentaje de Suelo Mojado (PSM) y Frecuencia de Riego (Fr)',
          formula: 'PSM(\\%) = \\frac{A_{mojada}}{A_{total}}\\times 100 \\quad ; \\quad L_{A,loc} = AD\\cdot UR\\cdot\\frac{PSM}{100} \\quad ; \\quad Fr = \\left\\lfloor \\frac{L_{A,loc}}{N_n} \\right\\rfloor',
          variables: [
            { symbol: 'Fr', meaning: 'Intervalo entre riegos (siempre truncado hacia abajo)', unit: 'días' },
          ],
        },
      ],
      thresholds: [
        { label: 'PSM Marco Amplio (Frutales)', range: '25 – 35%', meaning: 'Mínimo necesario para estabilidad radicular y producción.', status: 'optimo' },
        { label: 'PSM Marco Medio (<2.5 m)', range: '40 – 60%', meaning: 'Hortalizas y frutales en alta densidad.', status: 'optimo' },
        { label: 'PSM Marco Reducido', range: '70 – 90%', meaning: 'Cultivos densos en cama/cinta continua.', status: 'optimo' },
        { label: 'Fr < 1 día', range: 'Riego por pulsos', meaning: 'Dividir la dosis diaria en 2 a 6 pulsos cortos (arenosos/sustratos).', status: 'alerta' },
      ],
      commonPitfall: {
        title: 'Dividir Nt (en m³/ha/d) directamente entre Q_sector (en m³/h) cuando el área A ≠ 1 ha',
        explanation: 'Esa fórmula solo coincide numéricamente si el sector mide exactamente 1 ha; si el sector mide 5 ha, produce un tiempo de riego 5 veces menor al real.',
        howToAvoid: 'Usa siempre Ps (mm/h) = (Qe·n_lat)/(Sl·Sg) y TR = Nt(mm/d)/Ps, o multiplica Nt(m³/ha/d) × A(ha) antes de dividir por Q_sector.',
      },
      debugNote: {
        title: 'Nota de Depuración #6: Fórmula de Tiempo de Riego (TR) con Área A',
        slideText: 'La diapositiva de Programación escribía Ps = (#goteros × Qe)/1000 (m³/h para área A) y luego TR = Nt / Ps con Nt en m³/ha/d.',
        correction: 'En IrrigaStudio (`scheduling.ts`) el tiempo de riego es invariante respecto al área: TR = Nt(mm/d)/Ps(mm/h) = [Nt(m³/ha/d) × A(ha)] / Q_sector(m³/h).',
      },
      quickTableKey: 'ea_rlaf',
      microChecks: [
        {
          id: 'u4-l4-q1',
          question: 'Si LA_loc = 11.8 mm y la necesidad neta diaria es Nn = 4.2 mm/d, ¿qué frecuencia Fr se programa en campo?',
          options: [
            'Cada 3 días (redondeando 2.81 arriba)',
            'Cada 2 días (redondeando siempre al entero inferior ⌊2.81⌋)',
            'Cada 5 días',
            'Cada 1 día obligatoriamente',
          ],
          correctIndex: 1,
          explanation: 'Fr = ⌊11.8 / 4.2⌋ = ⌊2.81⌋ = 2 días. Redondear hacia arriba haría superar el umbral de agotamiento causando estrés.',
        },
      ],
    },
    {
      id: 'u4-l5',
      moduleId: 'IV',
      order: 5,
      title: 'Fertirriego I: Cuantitativo vs. Proporcional, Solubilidad, Índice Salino y CMA',
      subtitle: 'Eficiencia nutricional, propiedades de fertilizantes solubles y límite salino CMA',
      durationMin: 7,
      coreIdea: [
        'La fertirrigación aplica nutrientes disueltos directamente en el bulbo húmedo, elevando drásticamente la eficiencia frente al abonamiento tradicional (ej. N sube de 15–50% a 50–80%, P de 5–30% a 30–40%, K de 30–40% a 40–60%).',
        'Existen dos modalidades operativas: Cuantitativa (dosis en kg/ha/día; CE y pH varían durante el riego; suelos francos, laterales <100 m) y Proporcional (concentración constante en ppm o mEq/L; CE y pH estables; suelos arenosos/sustratos, laterales >100 m, emisores <1 L/h).',
        'Para no salinizar la rizósfera, la Cantidad Máxima de Fertilizante por evento se acota con CMA = Q(m³) × (Cm − Car), procurando incrementos salinos de 200–400 ppm en gotero y sin exceder ~700 ppm.',
      ],
      formulas: [
        {
          label: 'Cantidad Máxima de Fertilizante por Salinidad (CMA) y Factores de Óxidos',
          formula: 'CMA\\text{ (kg)} = Q\\text{ (m}^3\\text{)} \\times (C_m - C_{ar}) \\quad ; \\quad K_2O = 1.2\\,K \\quad ; \\quad P_2O_5 = 2.29\\,P',
          variables: [
            { symbol: 'C_m,\\,C_{ar}', meaning: 'Salinidad máxima tolerable y del agua de riego en g/L (= CE × 0.64)', unit: 'g/L' },
            { symbol: 'Q', meaning: 'Volumen de agua aplicado en el riego', unit: 'm³' },
          ],
        },
      ],
      thresholds: [
        { label: 'Incremento Salino Óptimo en Gotero', range: '200 – 400 ppm', meaning: 'Rango seguro para fertirriego frecuente.', status: 'optimo' },
        { label: 'Tope Salino por Evento', range: '> 700 ppm', meaning: 'Alerta de estrés osmótico en solución nutritiva.', status: 'alerta' },
        { label: 'Alto Índice Salino (base NaNO₃=100)', range: 'KCl 116.3 | NH₄NO₃ 104.7', meaning: 'Evitar en aguas salinas; preferir MKP (8.4) o MAP (29.9).', status: 'critico' },
      ],
      commonPitfall: {
        title: 'Olvidar convertir K elemental a K₂O (×1.2) o P elemental a P₂O₅ (×2.29)',
        explanation: 'Las etiquetas comerciales de fertilizantes (ej. Sulfato de Potasio 50% K₂O, MAP 61% P₂O₅) se expresan en óxidos, mientras la solución nutritiva proporcional suele pedirse en mEq/L o ppm de elemento (K⁺, P).',
        howToAvoid: 'Aplica siempre K → K₂O (×1.20) y P → P₂O₅ (×2.29) antes de dividir entre la riqueza comercial del fertilizante.',
      },
      debugNote: {
        title: 'Nota de Depuración #7: Tabla de Fertilizantes (Reacción y Solubilidad)',
        slideText: 'La diapositiva de Fertirriego mostraba Urea con CE=482 dS/m, Nitrato de Amonio con reacción "Básica" y solubilidad de Mg(NO₃)₂ bajando de 760 (10°C) a 710 (20°C).',
        correction: 'La tabla validada de IrrigaStudio corrige los 3 errores: Urea es neutra/no electrolito hasta hidrolizarse; Nitrato de Amonio tiene reacción residual ÁCIDA en suelo por nitrificación del NH₄⁺; y la solubilidad de Mg(NO₃)₂ crece con T° (665 → 710 → 760 → 800 g/L).',
      },
      quickTableKey: 'fertilizantes',
      microChecks: [
        {
          id: 'u4-l5-q1',
          question: 'Si deseas aplicar fertirriego en un suelo arenoso o sustrato con cultivos intensivos manteniendo CE y pH constantes en el gotero, ¿qué modalidad debes elegir?',
          options: ['Cuantitativa', 'Proporcional', 'Aplicación al voleo', 'Gravedad por melgas'],
          correctIndex: 1,
          explanation: 'El fertirriego proporcional inyecta a tasa fija respecto al caudal de agua, manteniendo CE y pH estables en todo momento (esencial en arenosos y sustratos).',
        },
      ],
    },
    {
      id: 'u4-l6',
      moduleId: 'IV',
      order: 6,
      title: 'Fertirriego II: Compatibilidad (Tanques A/B/C), Inyectores y Casos Resueltos',
      subtitle: '6 reglas de mezclas, Venturi vs. bomba, tiempo de inyección vs. TR y mezclador interactivo',
      durationMin: 9,
      coreIdea: [
        'Al concentrar fertilizantes en tanques de solución madre, mezclar fuentes incompatibles provoca precipitados insolubles (yeso CaSO₄, fosfatos de calcio o magnesio) que tapan irreversiblemente los emisores. Por ello se emplea el esquema estándar de 3 tanques: Tanque A (Calcio y nitratos), Tanque B (Fosfatos y sulfatos) y Tanque C (Ácidos).',
        'Los 3 métodos de inyección son: Tanque fertilizador (concentración decreciente, bajas pérdidas de carga), Inyector Venturi (sin piezas móviles, buen caudal, ALTAS pérdidas de carga) y Bomba dosificadora/centrífuga (caudal constante, pérdida de carga nula).',
        'En todo cálculo de fertirriego debe verificarse que el volumen de solución madre quepa en el tanque y que el tiempo de inyección sea estrictamente menor al tiempo de riego (t_iny < TR), dejando 10–15% de agua limpia al inicio y al final.',
      ],
      keyPoints: [
        { title: 'Las 6 Reglas de Oro al preparar mezclas', detail: '1) Llenar tanque al 50% con agua. 2) Líquidos antes que sólidos solubles. 3) Añadir lentamente con agitación. 4) SIEMPRE ácido sobre agua (jamás al revés). 5) NUNCA mezclar Calcio con Sulfatos ni Fosfatos. 6) Hacer prueba previa en frasco.' },
        { title: 'Esquema de 3 Tanques', detail: 'Tanque A: Ca(NO₃)₂, Mg(NO₃)₂, KNO₃, NH₄NO₃, quelatos | Tanque B: H₃PO₄, MAP, MKP, (NH₄)₂SO₄, K₂SO₄, MgSO₄, KNO₃ | Tanque C: Ácidos (HNO₃, H₂SO₄).' },
      ],
      workedExample: {
        title: 'Casos Resueltos 1 (Proporcional SK) y 2 (Cuantitativo NPK) del Curso',
        statement: 'Caso 1: 20 ha, 10 mEq/L K⁺, TR=2 h, Ps=2.5 mm/h, SK (50% K₂O, sol. 10%), inyectores de 5,000 vs. 2,000 L/h. Caso 2: 12 ha, dosis 2-2-5 kg/ha/d (NA 33%/15%, AF 61%/25%, KCl 60%/15%), Venturi 1,800 L/h.',
        steps: [
          { step: 'Caso 1 — Volumen de agua y K₂O requerido', calculation: 'V = 2.5×10×2×20 = 1,000 m³; 10 mEq K/L × 39 × 1.2 = 468 g K₂O/m³', result: '468 kg K₂O → 936 kg SK (50%)' },
          { step: 'Caso 1 — Solución madre (10% = 100 kg/m³) y t_iny', calculation: 'V_madre = 9.36 m³ (tanque 10 m³); t1 = 9360/5000; t2 = 9360/2000', result: 't1 = 1.872 h (OK ≤ 2 h) | t2 = 4.68 h (CRÍTICO > 2 h)' },
          { step: 'Caso 2 — Pesos comerciales y volumen total (12 ha)', calculation: 'NA=72.73 kg (484.9 L) + AF=39.34 kg (157.4 L) + KCl=100 kg (666.7 L)', result: 'V_total = 1,308.9 L → t_iny = 1308.9/1800 = 0.73 h (43.6 min)' },
        ],
        conclusion: 'Siempre valida t_iny frente a TR: un inyector subdimensionado (2,000 L/h en Caso 1) hace físicamente imposible aplicar la dosis durante las 2 horas de riego.',
      },
      commonPitfall: {
        title: 'Mezclar Nitrato de Calcio con MAP, MKP, Sulfato de Potasio o Sulfato de Magnesio',
        explanation: 'En solución concentrada de tanque madre, Ca²⁺ reacciona al instante con SO₄²⁻ (precipitando yeso CaSO₄) y con PO₄³⁻ (precipitando fosfatos de calcio insolubles).',
        howToAvoid: 'Verifica cualquier combinación en el Mezclador de Tanques A/B/C interactivo debajo antes de preparar la solución madre.',
      },
      visualizerId: 'fertigation-tank-mixer',
      quickTableKey: 'fertilizantes',
      microChecks: [
        {
          id: 'u4-l6-q1',
          question: '¿Cuál de las siguientes mezclas concentradas en un mismo tanque madre provocará precipitación de yeso (CaSO₄)?',
          options: [
            'Nitrato de Calcio + Nitrato de Potasio',
            'Nitrato de Calcio + Sulfato de Potasio (o Sulfato de Magnesio)',
            'Urea + Nitrato de Amonio',
            'Nitrato de Magnesio + Nitrato de Calcio',
          ],
          correctIndex: 1,
          explanation: 'El Calcio (Tanque A) NUNCA debe mezclarse concentrado con Sulfatos ni Fosfatos (Tanque B) porque precipita yeso (CaSO₄) o fosfatos insolubles.',
        },
      ],
    },
  ],
};
