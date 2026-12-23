import type { ClinicalCase } from '../types/irrigation';

export const CLINICAL_CASES: ClinicalCase[] = [
  {
    id: 'case-01-c1a',
    code: 'Caso 1 · Cuest. 1A',
    unitId: 'II',
    title: 'Palto y Naranja en Suelo Arcilloso (10 ha)',
    subtitle: 'Selección de método de riego y prevención de asfixia/Phytophthora',
    context:
      'Predio frutícola de 10 ha (5 ha de palto y 5 ha de naranja) con pendiente del 2%, agua proveniente de canal superficial con sedimentos, suelo de 1 m de profundidad: horizonte 0–30 cm arcilloso y 30–100 cm franco arcilloso.',
    fieldData: [
      { label: 'Área y cultivos', value: '10 ha (5 ha Palto + 5 ha Naranja)' },
      { label: 'Perfil de suelo', value: '0–30 cm Arcilloso / 30–100 cm Franco Arcilloso' },
      { label: 'Pendiente / Fuente', value: '2% · Agua de canal (sedimentos)' },
    ],
    questions: [
      {
        id: 'c1-q1',
        prompt: '¿Qué sistema de riego y manejo hidráulico es agronómicamente más seguro?',
        options: [
          'Riego por melgas inundando toda la superficie para mojar rápido la arcilla',
          'Goteo o microaspersión con prefiltrado (desarenador/grava) y caudales bajos por sectores',
          'Surcos largos de 200 m con gran caudal de cabecera',
          'Inundación continua tipo poza',
        ],
        correctIndex: 1,
        explanation:
          'El palto es extremadamente sensible a la anoxia y a Phytophthora en suelos arcillosos; el riego localizado con bajo caudal y prefiltrado de sedimentos controla la humedad sin saturar el cuello.',
      },
      {
        id: 'c1-q2',
        prompt: '¿Qué precaución crítica exige el agua de canal antes de ingresar a los emisores?',
        options: [
          'Ninguna, los goteros toleran arenas y limos sin problema',
          'Prefiltrado de sólidos en suspensión (desarenador/hidrociclón + filtros de grava/anillas ≤1/10 del paso)',
          'Añadir arena fina para estabilizar el pH',
          'Mezclarla con sal común',
        ],
        correctIndex: 1,
        explanation:
          'El agua superficial de canal arrastra arenas, limos y algas que taponan rápidamente emisores de bajo caudal si no se prefiltran.',
      },
    ],
    rubric: {
      optimalDecision:
        'Riego localizado (goteo con doble lateral o microaspersión de bajo caudal) sectorizando palto y naranja por separado, más estación de filtrado completa (desarenador + filtros de grava/anillas).',
      scientificBasis:
        'Un suelo arcilloso en los primeros 30 cm posee infiltración lenta (<5 mm/h) y bajo espacio aéreo (~6–10% a saturación). El palto requiere >12% de aireación constante para evitar pudrición radicular.',
      commonErrors: [
        'Proponer gravedad (surcos/melgas) en palto sobre suelo arcilloso.',
        'Olvidar separar turnos de palto y naranja (distinto Kc y sensibilidad a anoxia).',
      ],
    },
    lessonId: 'u2-l4',
    labId: 'uniformity-bulb',
  },
  {
    id: 'case-02-c1b',
    code: 'Caso 2 · Cuest. 1B',
    unitId: 'II',
    title: 'Papa en Suelo Franco Arenoso con Pozo a 40 m',
    subtitle: 'Eficiencia hídrica y costo energético de bombeo profundo',
    context:
      'Lote de cultivo de papa sobre suelo franco arenoso de 80 cm de profundidad y pendiente suave de 0.5%. La única fuente hídrica es un pozo tubular cuyo nivel dinámico se encuentra a 40 m de profundidad.',
    fieldData: [
      { label: 'Cultivo / Profundidad', value: 'Papa · Suelo 80 cm' },
      { label: 'Textura / Pendiente', value: 'Franco Arenoso · 0.5%' },
      { label: 'Fuente de agua', value: 'Pozo tubular a 40 m (alto bombeo)' },
    ],
    questions: [
      {
        id: 'c2-q1',
        prompt: '¿Qué método de riego minimiza el costo energético por hectárea y las pérdidas por percolación?',
        options: [
          'Surcos tradicionales por gravedad',
          'Riego por goteo (cintas) de alta eficiencia (Ea ≈ 90%)',
          'Melgas en contorno',
          'Inundación por pozas',
        ],
        correctIndex: 1,
        explanation:
          'Bombear desde 40 m exige maximizar cada m³ extraído. En suelo franco arenoso (alta permeabilidad, VIb 20–30 mm/h), el goteo evita percolación profunda y reduce horas de bombeo frente a gravedad o aspersión (que exige además 2–4 bar adicionales).',
      },
      {
        id: 'c2-q2',
        prompt: '¿Qué ventaja adicional ofrece el goteo frente a aspersión en el cultivo de papa?',
        options: [
          'Moja el follaje promoviendo rancha (Phytophthora infestans)',
          'Mantiene el follaje seco (menor presión fúngica) y trabaja a menor presión (1–2 bar vs. 2–4 bar)',
          'Elimina la necesidad de fertilizar',
          'Aumenta la evaporación directa del viento',
        ],
        correctIndex: 1,
        explanation:
          'Además de ahorrar energía en presión de operación, el goteo no moja el follaje de la papa, reduciendo incidencia de enfermedades foliares.',
      },
    ],
    rubric: {
      optimalDecision:
        'Riego por goteo con cintas (1–2 bar), idealmente con variador de frecuencia (VFD) en la bomba del pozo y programación con umbral p = 0.30 para papa.',
      scientificBasis:
        'Cada m³ bombeado desde 40 m tiene alto costo en kWh/m³. En franco arenoso la eficiencia de gravedad cae a 45–55%, duplicando el gasto eléctrico respecto al goteo (85–90%).',
      commonErrors: [
        'Elegir surcos solo porque la pendiente (0.5%) es plana, ignorando la permeabilidad y el bombeo de 40 m.',
        'Instalar aspersión sin evaluar el costo energético extra (2–4 bar) ni el riesgo de rancha foliar en papa.',
      ],
    },
    lessonId: 'u2-l4',
    labId: 'scheduling-rlaf',
  },
  {
    id: 'case-03-c1c',
    code: 'Caso 3 · Cuest. 1C',
    unitId: 'II',
    title: 'Alfalfa en Suelo Superficial (40 cm) con Reservorio',
    subtitle: 'Cultivo denso de cobertura total y láminas ligeras frecuentes',
    context:
      'Parcela forrajera de alfalfa instalada en suelo franco arcillo arenoso de solo 40 cm de profundidad útil, pendiente 1.5%, abastecida desde un reservorio elevado.',
    fieldData: [
      { label: 'Cultivo / Profundidad', value: 'Alfalfa (cobertura densa) · 40 cm' },
      { label: 'Textura / Pendiente', value: 'Franco arcillo arenoso · 1.5%' },
      { label: 'Fuente', value: 'Reservorio de regulación' },
    ],
    questions: [
      {
        id: 'c3-q1',
        prompt: '¿Qué método de riego se adapta mejor a un cultivo forrajero denso en suelo poco profundo?',
        options: [
          'Aspersión (móvil o fija) aplicando láminas ligeras y frecuentes',
          'Goteo con 1 cinta cada 3 metros',
          'Melgas largas con láminas de 100 mm',
          'Secano sin riego',
        ],
        correctIndex: 0,
        explanation:
          'La alfalfa cubre el 100% del terreno y en 40 cm de suelo almacena poca lámina; la aspersión moja uniformemente todo el dosel con láminas controladas sin percolar.',
      },
      {
        id: 'c3-q2',
        prompt: '¿Por qué la profundidad limitada de 40 cm obliga a riegos frecuentes de lámina ligera?',
        options: [
          'Porque al ser poco profundo el depósito de Agua Fácilmente Aprovechable (AFA) es pequeño y láminas pesadas percolarían de inmediato',
          'Porque la alfalfa no tolera el agua capilar',
          'Porque la aspersión solo funciona 1 vez al mes',
          'Porque el suelo de 40 cm tiene porosidad 0%',
        ],
        correctIndex: 0,
        explanation:
          'La lámina neta Lr es proporcional a la profundidad radicular Z; con Z = 40 cm el almacén es reducido y exige frecuencias más cortas.',
      },
    ],
    rubric: {
      optimalDecision:
        'Riego por aspersión con intensidad de aplicación inferior a la VIb del suelo (~10–15 mm/h) y turnos frecuentes de lámina ligera.',
      scientificBasis:
        'Con solo 40 cm de profundidad, el agua fácilmente aprovechable es pequeña; el goteo superficial estorba los cortes mecánicos frecuentes de la alfalfa y requeriría altísima densidad de cintas.',
      commonErrors: [
        'Proponer goteo superficial sin considerar el daño por maquinaria de corte de alfalfa.',
        'Programar láminas pesadas propias de perfiles de 1.5 m en un suelo efectivo de solo 40 cm.',
      ],
    },
    lessonId: 'u2-l4',
    labId: 'soil-physics',
  },
  {
    id: 'case-04-c1d',
    code: 'Caso 4 · Cuest. 1D',
    unitId: 'II',
    title: 'Maíz en Ladera de 10% con Suelo Arcilloso y Lluvias',
    subtitle: 'Conservación de suelos, erosión y suplementación en ladera',
    context:
      'Campo andino de maíz en suelo arcilloso de 40 cm de profundidad con pendiente pronunciada de 10%, dependiente principalmente de precipitaciones estacionales.',
    fieldData: [
      { label: 'Cultivo / Suelo', value: 'Maíz · Arcilloso, 40 cm' },
      { label: 'Pendiente', value: '10% (alta susceptibilidad a erosión)' },
      { label: 'Fuente', value: 'Precipitaciones (secano)' },
    ],
    questions: [
      {
        id: 'c4-q1',
        prompt: '¿Qué estrategia de manejo de suelo y agua corresponde en primera instancia?',
        options: [
          'Surcos a favor de la pendiente para evacuar rápido el agua',
          'Surcos en contorno (curvas a nivel), conservación de suelos y cosecha de agua; si se suplementa riego, aspersión baja intensidad o goteo PC',
          'Melgas de 100 m de largo',
          'Inundación por gravedad',
        ],
        correctIndex: 1,
        explanation:
          'Con 10% de pendiente y arcilla de baja infiltración (<5 mm/h), el agua superficial genera erosión severa; se requiere labranza en contorno y, de suplementar riego, sistemas presurizados sin escorrentía.',
      },
      {
        id: 'c4-q2',
        prompt: 'Si en el futuro se instala riego por goteo en esa ladera de 10%, ¿qué tipo de emisor es obligatorio?',
        options: [
          'Emisor laminar (x = 1.0)',
          'Emisor autocompensante PC (x ≈ 0) para mantener caudal uniforme pese al desnivel topográfico',
          'Orificio simple sin compensación',
          'Cualquier cinta de pared ultrafina sin regulador',
        ],
        correctIndex: 1,
        explanation:
          'Un desnivel de 10% cambia fuertemente la presión a lo largo del lateral (1 m de altura = 1 mca); los emisores PC (x ≈ 0) garantizan uniformidad.',
      },
    ],
    rubric: {
      optimalDecision:
        'Agricultura de conservación en curvas a nivel (surcos en contorno + zanjas de infiltración/cosecha de agua). Si se incorpora riego suplementario: aspersión de baja intensidad (<VIb) o goteo autocompensante (x ≈ 0).',
      scientificBasis:
        'La gravedad convencional está limitada a pendientes ≤2–3%; en 10% sobre suelo arcilloso somero la velocidad del flujo arrastra la capa arable.',
      commonErrors: [
        'Proponer surcos convencionales o melgas en pendiente del 10%.',
        'Usar aspersores de alta precipitación (>VIb de la arcilla) provocando escorrentía erosiva.',
      ],
    },
    lessonId: 'u2-l4',
    labId: 'infiltration',
  },
  {
    id: 'case-05-majes',
    code: 'Caso 5 · Módulo 0',
    unitId: '0',
    title: 'Crisis Hidro-Geológica en Irrigación Majes – Siguas',
    subtitle: 'Sobrerriego en Regosoles sobre gravas, salinización y remoción en masa',
    context:
      'En la pampa de Majes (<2 mm lluvia/año, 1,400 msnm, agua trasvasada desde Condoroma a 4,158 msnm), los suelos arenosos/franco arenosos yacen sobre gravas permeables. La cédula 2010 concentró 53.9% en alfalfa (17,671 m³/ha/año por aspersión). En el valle vecino de Siguas aparecieron afloramientos, el deslizamiento El Zarzal (2004–2023) y la CE en pasta saturada escaló a 131.6–171.3 dS/m.',
    fieldData: [
      { label: 'Suelos Majes', value: 'Regosoles arenosos sobre gravas (muy permeables)' },
      { label: 'Cédula dominante', value: 'Alfalfa 53.9% (17,671 m³/ha/año)' },
      { label: 'Impacto Siguas', value: 'Deslizamiento El Zarzal · CE pasta 131–171 dS/m' },
    ],
    questions: [
      {
        id: 'c5-q1',
        prompt: '¿Qué mecanismo explica que el agua dulce de Condoroma (0.51 dS/m) haya salinizado el valle de Siguas hasta >130 dS/m?',
        options: [
          'Lluvias ácidas del océano Pacífico',
          'El sobrerriego infiltró a través de gravas disolviendo sales fósiles del subsuelo y afloró por evaporación en el talud y valle de Siguas',
          'Uso de agua de mar en los aspersores',
          'Baja permeabilidad de las gravas',
        ],
        correctIndex: 1,
        explanation:
          'El agua percolada por encima del módulo de riego migró lateralmente disolviendo sales geológicas acumuladas en el desierto y aflorando en Siguas.',
      },
      {
        id: 'c5-q2',
        prompt: '¿Qué medidas agronómicas corrigen la causa raíz del problema?',
        options: [
          'Aumentar el volumen de riego en alfalfa',
          'Reconversión a goteo/pulsos, cumplimiento estricto del módulo de riego, control de frente húmedo (FDR) y drenaje interceptor',
          'Nivelar los suelos eliminando los primeros 50 cm',
          'Sustituir goteo por inundación',
        ],
        correctIndex: 1,
        explanation:
          'Cortar la percolación profunda mediante RLAF por pulsos, monitoreo de frente húmedo y respeto al módulo hídrico detiene la recarga hacia los deslizamientos.',
      },
    ],
    rubric: {
      optimalDecision:
        'Cumplimiento estricto de módulos de riego, migración de aspersión/gravedad a goteo por pulsos con sensores de humedad multinivel, reconversión de cultivos de menor demanda y drenaje subsuperficial.',
      scientificBasis:
        'En Regosoles desérticos sobre gravas, cada exceso sobre Capacidad de Campo drena irreversiblemente hacia cotas inferiores movilizando sales y desestabilizando taludes.',
      commonErrors: [
        'Atribuir la salinización a mala calidad original del agua de Condoroma (su CE era ~0.51–0.56 dS/m, buena calidad).',
        'Ignorar la geología subyacente (gravas permeables sobre formación Moquegua) al planificar módulos de riego.',
      ],
    },
    lessonId: 'm0-l4',
    labId: 'soil-physics',
  },
  {
    id: 'case-06-pozo',
    code: 'Caso 6 · Unidad I',
    unitId: 'I',
    title: 'Diagnóstico Integral de Agua de Pozo Marginal',
    subtitle: 'Por qué RAS = 6.27 con CEa = 3.80 dS/m NO reduce infiltración',
    context:
      'Un análisis de laboratorio de pozo reporta pH = 7.55, CEa = 3.80 dS/m, Ca = 12.3, Mg = 7.58, K = 0.07, Na = 19.78, NO₃ = 2.47, CO₃ = 0, HCO₃ = 7.70, SO₄ = 2.34, Cl = 27.20 mEq/L y B = 0.41 mg/L.',
    fieldData: [
      { label: 'CEa / pH / Boro', value: '3.80 dS/m · pH 7.55 · B = 0.41 mg/L' },
      { label: 'RAS / RAS°', value: 'RAS = 6.27 · RAS° ≈ 8.45–8.62' },
      { label: 'SP / CSR / Cl⁻', value: 'SP = 28.37 · CSR = -12.18 · Cl = 27.20 mEq/L' },
    ],
    questions: [
      {
        id: 'c6-q1',
        prompt: 'Según FAO-29, ¿cuál es el grado de restricción de INFILTRACIÓN de esta agua?',
        options: [
          'Severa porque RAS > 6',
          'Ninguna, porque para RAS 6–12 una CEa = 3.80 dS/m (> 1.9) flocula las arcillas',
          'Severa porque CSR = -12.18 es negativo',
          'No se puede evaluar sin conocer la textura',
        ],
        correctIndex: 1,
        explanation:
          'Por el efecto floculante de las sales, en la matriz FAO-29 para RAS 6–12 basta CEa > 1.9 dS/m para no tener reducción de infiltración.',
      },
      {
        id: 'c6-q2',
        prompt: '¿Cuáles son las verdaderas restricciones críticas que limitan el uso de este pozo?',
        options: [
          'Toxicidad severa por Boro y pH extremo',
          'Salinidad severa (CEa > 3.0), toxicidad severa por Cloruros (27.2 > 10 mEq/L) y SP no recomendable (28.37)',
          'Carbonato de Sodio Residual (CSR) alto',
          'Error grave de balance iónico',
        ],
        correctIndex: 1,
        explanation:
          'El balance iónico es excelente (39.73 vs 39.71), Boro es seguro (<0.7) y CSR < 0 implica ningún peligro; los limitantes reales son salinidad, cloruros y bicarbonatos en goteo.',
      },
    ],
    rubric: {
      optimalDecision:
        'Evitar aspersión foliar y cultivos sensibles (palto, cítricos, frijol). Usar solo en cultivos tolerantes (espárrago, algodón, cebada) con FL o mezclar con agua superficial de baja CE, más acidificación si va a RLAF (HCO₃ = 7.70 mEq/L).',
      scientificBasis:
        'Contrastando USSL (C4-S1) con FAO-29 se separa correctamente el efecto osmótico/tóxico del efecto estructural floculante.',
      commonErrors: [
        'Confundir CSR negativo (-12.18) con peligro alto.',
        'Diagnosticar problemas de infiltración mirando el RAS aislado sin la CEa.',
      ],
    },
    lessonId: 'u1-l6',
    labId: 'water-quality',
  },
  {
    id: 'case-07-mezcla',
    code: 'Caso 7 · Unidad II',
    unitId: 'II',
    title: 'Estrategia de Mezcla Canal + Pozo en Maíz',
    subtitle: 'Ampliación de frontera agrícola aceptando 90% de rendimiento',
    context:
      'Para irrigar maíz (ETc = 600 mm, CEe 100% = 1.7 dS/m, CEe 90% = 2.5 dS/m) se dispone de agua de canal (CE₁ = 0.35 dS/m, RAS = 0.44) y pozo salino-sódico (CE₂ = 3.90 dS/m, RAS = 18.8, B = 4.2 mg/L).',
    fieldData: [
      { label: 'Agua 1 (Canal)', value: 'CE = 0.35 dS/m · RAS = 0.44 · B = 0' },
      { label: 'Agua 2 (Pozo)', value: 'CE = 3.90 dS/m · RAS = 18.8 · B = 4.2 mg/L' },
      { label: 'Mezcla 90% Maíz', value: 'CEm = 1.667 dS/m → 62.9% A1 + 37.1% A2' },
    ],
    questions: [
      {
        id: 'c7-q1',
        prompt: '¿Qué ocurre con el RAS y con el Boro al mezclar 63% agua de canal + 37% agua de pozo?',
        options: [
          'El RAS baja de 18.8 a ~8.55 y el Boro se diluye a ~1.56 mg/L (tolerable para maíz: 2–4 mg/L)',
          'El RAS se mantiene en 18.8 porque es una propiedad fija del pozo',
          'El Boro sube a 8.4 mg/L',
          'No se puede mezclar porque ambas tienen distinta CE',
        ],
        correctIndex: 0,
        explanation:
          'Al recalcular linealmente los iones (Ca, Mg, Na, B), el RAS cae a 8.55 y el Boro baja de 4.2 a ~1.56 mg/L, dentro del rango moderadamente tolerante del maíz.',
      },
      {
        id: 'c7-q2',
        prompt: '¿Cómo se obtiene la conductividad objetivo CEm = 1.67 dS/m para aceptar 90% de rendimiento en maíz (CEe = 2.5)?',
        options: [
          'Aplicando la relación de Maas & Hoffman (1976): CEm = CEe / 1.5 = 2.5 / 1.5 = 1.67 dS/m',
          'Multiplicando CEe por 1.5 (= 3.75 dS/m)',
          'Usando directamente CEa = 0.35 dS/m',
          'Sumando CE₁ + CE₂',
        ],
        correctIndex: 0,
        explanation:
          'Para una fracción de lavado práctica (~15%), el extracto de saturación concentra ~1.5× la salinidad del agua (CEe ≈ 1.5·CEa), de modo que CEm = CEe / 1.5.',
      },
    ],
    rubric: {
      optimalDecision:
        'Adoptar meta de 90% de rendimiento (CEm = 2.5/1.5 = 1.67 dS/m), mezclando ~63% canal + 37% pozo en reservorio de homogenización y aplicando FL ≈ 15.3% (LA ≈ 709 mm).',
      scientificBasis:
        'La mezcla diluye tanto la salinidad osmótica como la sodicidad (RAS) y el Boro, permitiendo expandir más del 50% el área regable respecto a usar solo el canal.',
      commonErrors: [
        'Promediar linealmente RAS₁ y RAS₂ en lugar de recalcular desde Ca_m, Mg_m y Na_m.',
        'Olvidar verificar si un ión tóxico específico (como el Boro) sigue superando el umbral del cultivo tras la mezcla.',
      ],
    },
    lessonId: 'u2-l2',
    labId: 'salinity-mix',
  },
  {
    id: 'case-08-carmenere',
    code: 'Caso 8 · Unidad II',
    unitId: 'II',
    title: 'Acidificación en Viñedo Carmenere (Trampa PE H₃PO₄)',
    subtitle: 'PE efectivo 98 vs. errata 32.6 y protección de la reserva alcalina',
    context:
      'En un viñedo Carmenere se requiere tratar V = 3,000 m³ de agua con pH = 7.2 y [HCO₃⁻] = 1.25 mEq/L usando Ácido Fosfórico (ρ = 1.7 kg/L, pureza 90%) para neutralizar el 70% de los bicarbonatos.',
    fieldData: [
      { label: 'Agua / Volumen', value: 'pH 7.2 · HCO₃⁻ = 1.25 mEq/L · V = 3,000 m³' },
      { label: 'Ácido Fosfórico', value: 'ρ = 1.7 kg/L · Pureza 90% · f_neut = 70%' },
      { label: 'Dosis PE=98 vs 32.6', value: '168.1 L reales vs. 55.9 L (errata diapo)' },
    ],
    questions: [
      {
        id: 'c8-q1',
        prompt: '¿Por qué la dosis real es 168.1 L y no ~56 L?',
        options: [
          'Porque al pH del agua de riego (6.0–7.0) el H₃PO₄ solo disocia 1 protón (PE efectivo = 98 mg/mEq, pKa1=2.15, pKa2=7.20)',
          'Porque la densidad del ácido se multiplica por 3',
          'Porque el viñedo absorbe el doble de fósforo',
          'Porque el bicarbonato tiene valencia 3',
        ],
        correctIndex: 0,
        explanation:
          'Usar PE = 32.6 asume disociación completa de los 3 protones (solo ocurre a pH > 12), subestimando la dosis real a un tercio.',
      },
      {
        id: 'c8-q2',
        prompt: 'Al neutralizar 70% de 1.25 mEq/L queda [HCO₃⁻]_res = 0.375 mEq/L (< 0.5). ¿Qué precaución debes tomar?',
        options: [
          'Subir la neutralización al 95% para eliminar todo el bicarbonato',
          'Reducir f_neut a ~60% (dejar ≥ 0.50 mEq/L) y monitorear pH en línea para evitar caída brusca hacia pH 4',
          'Añadir agua sobre el ácido concentrado',
          'No medir el pH nunca',
        ],
        correctIndex: 1,
        explanation:
          'Con agua de baja alcalinidad inicial (1.25 mEq/L), neutralizar 70% deja <0.5 mEq/L de reserva tampón; conviene bajar a 60% para conservar 0.50 mEq/L seguros.',
      },
    ],
    rubric: {
      optimalDecision:
        'Calcular SIEMPRE con PE = 98.0 mg/mEq para H₃PO₄, limitar la neutralización a 60% en este caso (reserva 0.50 mEq/L), inyectar ácido sobre agua y verificar pH final en gotero (~6.2–6.5).',
      scientificBasis:
        'La primera constante de disociación (pKa1=2.15) actúa completamente a pH 6–7, mientras la segunda (pKa2=7.20) apenas actúa por debajo de pH 7.',
      commonErrors: [
        'Aplicar el PE = 32.6 de la diapositiva dejando el agua sin acidificar realmente.',
        'Agotar la reserva de HCO₃⁻ por debajo de 0.5 mEq/L.',
      ],
    },
    lessonId: 'u2-l3',
    labId: 'acid-chlorination',
  },
  {
    id: 'case-09-dripnet',
    code: 'Caso 9 · Unidad II',
    unitId: 'II',
    title: 'Auditoría de 32 Goteros Dripnet (CU 85% con Subriego)',
    subtitle: 'Cuándo un CU "Bueno" oculta un déficit de caudal del 19%',
    context:
      'En la evaluación de campo (Práctica 4) de 32 goteros Dripnet de Q_nominal = 2.0 L/h aforados durante 3 minutos se obtuvo Q_prom = 1.61–1.62 L/h, DE = 0.18 L/h, CV = 11.2% y CU = 85.1%.',
    fieldData: [
      { label: 'Emisor nominal', value: 'Dripnet Q_nom = 2.0 L/h (32 puntos, 3 min)' },
      { label: 'Q_prom / Desviación', value: '1.62 L/h (−19% por debajo del nominal)' },
      { label: 'CU / CV%', value: 'CU = 85.1% (Bueno) · CV = 11.2% (Moderado)' },
    ],
    questions: [
      {
        id: 'c9-q1',
        prompt: 'Si el CU es 85% ("Bueno"), ¿significa que el cultivo está recibiendo la lámina programada?',
        options: [
          'Sí, porque todo CU > 80% garantiza el 100% de la lámina',
          'NO: Q_prom (1.62 L/h) está ~19% debajo del nominal (2.0 L/h), por lo que con el mismo TR el cultivo recibe casi 20% menos agua',
          'Sí, porque CV = 11% compensa el déficit',
          'Solo importa el gotero de mayor caudal',
        ],
        correctIndex: 1,
        explanation:
          'CU mide qué tan parejos son los goteros entre sí, no si entregan el caudal nominal. Aquí existe un subriego sistemático del 19%.',
      },
      {
        id: 'c9-q2',
        prompt: '¿Qué inspección de campo debe hacerse primero ante esta caída generalizada de caudal?',
        options: [
          'Cambiar todas las tuberías matrices sin medir presión',
          'Verificar presión real con manómetro en cabecera y cola del arco de riego, revisar filtros saturados y realizar lavado/acidificación si hay obturación parcial',
          'Reducir el tiempo de riego en 19%',
          'Cerrar los laterales a la mitad',
        ],
        correctIndex: 1,
        explanation:
          'Una caída uniforme del caudal suele deberse a baja presión de operación (válvula mal regulada o filtros colmatados) o inicio de incrustación generalizada.',
      },
    ],
    rubric: {
      optimalDecision:
        'Medir presiones en arco y fin de lateral, limpiar filtros/purgar laterales y, si el caudal real no recupera los 2.0 L/h, recalcular Ps y aumentar TR usando Q_real = 1.62 L/h.',
      scientificBasis:
        'La auditoría completa de RLAF requiere evaluar simultáneamente CU (uniformidad), CV% (dispersión) y la desviación frente a Q_nominal (suficiencia).',
      commonErrors: [
        'Reportar "sistema conforme" mirando únicamente CU = 85% sin contrastar con Q_nominal.',
        'Mantener los tiempos de riego calculados con Q_nom = 2.0 L/h acumulando estrés hídrico progresivo.',
      ],
    },
    lessonId: 'u2-l6',
    labId: 'uniformity-bulb',
  },
  {
    id: 'case-10-piearado',
    code: 'Caso 10 · Unidad III',
    unitId: 'III',
    title: 'Pie de Arado a 30 cm y Tensiómetros en Ladera 30%',
    subtitle: 'Colapso de macroporos (>50 µm) y flujo por potencial total Ψw',
    context:
      'Un lote mecanizado muestra encharcamiento tras riegos moderados: el análisis de poros indica colapso de PDR (>50 µm) entre 25 y 35 cm (Da subió a 1.72 g/cm³, Ea < 8%). En una ladera cercana con 30% de pendiente, un tensiómetro arriba marca 45 cb y otro abajo marca 35 cb.',
    fieldData: [
      { label: 'Capa compactada', value: '25–35 cm · Da = 1.72 g/cm³ · Ea < 8%' },
      { label: 'Ladera 30%', value: 'T1 (arriba) = 45 cb · T2 (abajo) = 35 cb' },
      { label: 'Distancia equilibrio', value: 'Δh = 100 cm · d_inclinada = 348 cm' },
    ],
    questions: [
      {
        id: 'c10-q1',
        prompt: '¿Qué práctica corrige físicamente el pie de arado a 25–35 cm?',
        options: [
          'Pasar más rastra superficial a 10 cm',
          'Subsolado a >40 cm en suelo friable + incorporación de materia orgánica y control de tráfico',
          'Aplicar láminas más pesadas por inundación',
          'Añadir cloruro de sodio',
        ],
        correctIndex: 1,
        explanation:
          'El subsolado rompe mecánicamente la suela compactada devolviendo macroporos PDR (>50 µm) para drenaje y exploración radicular.',
      },
      {
        id: 'c10-q2',
        prompt: 'Si T1 (45 cb, arriba) y T2 (35 cb, abajo) están separados 3.48 m sobre la ladera al 30%, ¿hacia dónde fluye el agua?',
        options: [
          'De T2 hacia T1 porque T2 está más húmedo',
          'No hay flujo neto (equilibrio hidráulico): los +100 cm de mayor Ψg en T1 compensan exactamente los -100 cm de menor Ψm',
          'Siempre hacia arriba por capilaridad',
          'Hacia abajo a máxima velocidad',
        ],
        correctIndex: 1,
        explanation:
          'El agua se mueve según Ψw = Ψg + Ψm. A 3.48 m de distancia inclinada (Δh = 100 cm), Ψw1 = Ψw2 y el flujo es nulo.',
      },
    ],
    rubric: {
      optimalDecision:
        'Ejecutar subsolado profundo (40–45 cm) con humedad adecuada, enmendar con materia orgánica y evaluar siempre dirección de flujo sumando Ψg + Ψm.',
      scientificBasis:
        'Al subir Da a 1.72 g/cm³, la porosidad cae a 35% y desaparecen los poros PDR (>50 µm). En laderas, la gravedad compensa diferencias de tensión matricial.',
      commonErrors: [
        'Asumir que el agua siempre fluye del tensiómetro con menor lectura (más húmedo) al de mayor lectura (más seco) ignorando la elevación.',
        'Subsolar en suelo saturado/plástico, empeorando el sellado subsuperficial en vez de fracturarlo.',
      ],
    },
    lessonId: 'u3-l6',
    labId: 'water-potential',
  },
  {
    id: 'case-11-tanques',
    code: 'Caso 11 · Unidad IV',
    unitId: 'IV',
    title: 'Crisis en Cabezal de Fertirriego: Precipitados e Inyector Lento',
    subtitle: 'Incompatibilidad Tanques A/B y tiempo de inyección > TR',
    context:
      'Un operador mezcló en un solo tanque madre Nitrato de Calcio + MAP + Sulfato de Magnesio, generando un lodo blanco que obstruyó los filtros. Además, para aplicar 936 kg de Sulfato de Potasio (solubilidad práctica 10% → 9,360 L de solución madre) en 20 ha con TR = 2 h, utilizó un inyector de 2,000 L/h.',
    fieldData: [
      { label: 'Mezcla fallida', value: 'Ca(NO₃)₂ + MAP + MgSO₄ en tanque único' },
      { label: 'Solución madre SK', value: '936 kg → 9.36 m³ (9,360 L)' },
      { label: 'Inyector vs. TR', value: '2,000 L/h → t_iny = 4.68 h vs. TR = 2.0 h' },
    ],
    questions: [
      {
        id: 'c11-q1',
        prompt: '¿Qué precipitados formó la mezcla y cómo debió separarse en el esquema de tanques?',
        options: [
          'Precipitó urea; todo va en Tanque C',
          'Precipitó yeso (CaSO₄) y fosfatos de calcio/magnesio insolubles; separar Nitrato de Calcio en Tanque A y MAP/MgSO₄ en Tanque B',
          'No hay precipitación, solo burbujas de aire',
          'Mezclar Ca(NO₃)₂ con H₂SO₄ en el mismo tanque',
        ],
        correctIndex: 1,
        explanation:
          'Calcio (Tanque A) jamás se concentra junto a fosfatos ni sulfatos (Tanque B); además MgSO₄ es incompatible con fosfatos concentrados.',
      },
      {
        id: 'c11-q2',
        prompt: 'Con 9,360 L de solución madre y TR = 2 h, ¿por qué falla el inyector de 2,000 L/h y qué caudal mínimo se requiere?',
        options: [
          'Falla porque requiere 4.68 h (> 2 h); un inyector de 5,000 L/h logra t_iny = 1.872 h (≤ 2 h) o bien fraccionar la dosis',
          'No falla, simplemente se apaga el riego a las 2 h y se deja el resto para otro mes',
          'Basta con disolver los 936 kg en 500 L de agua',
          'Usar un inyector de 1,000 L/h',
        ],
        correctIndex: 0,
        explanation:
          '9,360 L / 2,000 L/h = 4.68 h > TR (2 h). Con 5,000 L/h se inyecta en 1.872 h (o mejor aún, fraccionar en 2 eventos dejando 10–15% de lavado limpio).',
      },
    ],
    rubric: {
      optimalDecision:
        'Instalar esquema de 3 tanques (A: Calcio/nitratos, B: Sulfatos/fosfatos evitando MgSO₄+MAP juntos, C: Ácidos) y dimensionar inyector ≥5,000 L/h (o fraccionar la dosis en varios turnos) garantizando t_iny ≤ 0.80·TR.',
      scientificBasis:
        'El producto de solubilidad de CaSO₄ y fosfatos de Ca se supera instantáneamente en solución madre; además la solubilidad práctica del SK (10%) impide reducir el volumen debajo de 9.36 m³.',
      commonErrors: [
        'Forzar mayor concentración de SK sobre su solubilidad (111 g/L a 20°C) dejando sal sin disolver en el fondo.',
        'Operar sin tiempo de lavado final limpio (10–15% de TR), dejando fertilizantes concentrados dentro de los goteros.',
      ],
    },
    lessonId: 'u4-l6',
    labId: 'fertigation',
  },
  {
    id: 'case-12-moderno',
    code: 'Caso 12 · Puente Moderno',
    unitId: 'IV',
    title: 'Palto de Exportación en Regosol Costero (Gestión Moderna)',
    subtitle: 'Integración de Kl, riego por pulsos, sondas FDR y cámara de Scholander (RDC)',
    context:
      'Fundo agroexportador de palto en Regosol arenoso costero (Chavimochic/Olmos), marco 5×3 m, árboles jóvenes (4° año, copa 1 m → FAS ≈ 5%, Kl ≈ 0.17). Se observa percolación a 60 cm tras riegos largos de 3 horas continuas y alto gasto eléctrico de bombeo.',
    fieldData: [
      { label: 'Cultivo / Suelo', value: 'Palto 4° año (Kl ≈ 0.17) · Regosol arenoso' },
      { label: 'Problema actual', value: 'Percolación profunda con riegos continuos de 3 h' },
      { label: 'Sensores disponibles', value: 'Sonda FDR multinivel (10–70 cm) + Scholander + VFD' },
    ],
    questions: [
      {
        id: 'c12-q1',
        prompt: '¿Cómo debes reconfigurar la operación de riego para detener la percolación en el Regosol?',
        options: [
          'Aumentar a un solo riego de 6 horas semanales',
          'Aplicar Kl correspondiente al dosel joven, dividir la dosis diaria en 3–4 pulsos cortos y verificar con la sonda FDR que el frente húmedo no supere 40–50 cm',
          'Ignorar Kl usando Kl = 1.0 siempre',
          'Apagar la sonda FDR',
        ],
        correctIndex: 1,
        explanation:
          'En Regosoles arenosos la retención por metro es baja (~80 mm/m); los pulsos cortos guiados por sondas FDR mantienen agua y fertilizantes en la zona radicular activa.',
      },
      {
        id: 'c12-q2',
        prompt: 'En etapas fenológicas tolerantes, ¿cómo permite la cámara de Scholander ahorrar 15–25% de agua sin perder calidad?',
        options: [
          'Midendo el pH del tanque de ácidos',
          'Monitoreando el potencial hídrico xilemático (Ψ_xil) directo en la planta para aplicar Riego Deficitario Controlado (RDC)',
          'Sustituyendo los goteros por surcos',
          'Elevando la presión del bombeo al máximo',
        ],
        correctIndex: 1,
        explanation:
          'La cámara de Scholander mide el estrés real integrado de la planta (Ψ_xil), permitiendo ejecutar RDC con precisión científica.',
      },
    ],
    rubric: {
      optimalDecision:
        'Combinar programación clásica (Kl + Ea + CU + TR) con riego por pulsos cortos, control de frente húmedo mediante sondas FDR/TDR multinivel, ajuste fenológico con Kc dual/NDVI, RDC guiado por Scholander y bombeo con VFD.',
      scientificBasis:
        'Une el rigor clásico de AG4023 con las herramientas estándar de la agroexportación moderna (ver Archivo 05).',
      commonErrors: [
        'Aplicar riegos continuos largos en suelos arenosos de baja retención.',
        'Operar sensores modernos sin comprender los fundamentos físicos (CC, Ea, Kl, potencial hídrico).',
      ],
    },
    lessonId: 'u4-l4',
    labId: 'scheduling-rlaf',
  },
];
