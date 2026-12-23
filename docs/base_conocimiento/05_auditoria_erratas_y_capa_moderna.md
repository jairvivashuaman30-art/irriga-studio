# Auditoría Técnica: Erratas Corregidas y Capa Moderna de Campo

Este archivo garantiza que **IrrigaStudio** combine fidelidad pedagógica al curso con rigor científico y práctica agronómica actual.

## 1. Erratas Detectadas en las Diapositivas (para el cajón "Nota de Depuración Técnica")

| Tema / Archivo | Qué figuraba en el PDF | Corrección obligatoria en IrrigaStudio |
| :--- | :--- | :--- |
| **Ácido fosfórico ($H_3PO_4$)** *(Control de Salinidad)* | Peso equivalente = **32.6** (tabla) y **32.3** (ejercicio). | Al pH del agua de riego (6.0–7.0), el $H_3PO_4$ solo disocia su primer protón ($pK_{a1}=2.15, pK_{a2}=7.20$). Su **PE efectivo es ~98 mg/mEq**. Usar 32.6 subestima la dosis a 1/3 de lo real. La calculadora usa **98** por defecto y ofrece un switch educativo para comparar con el valor teórico de 3 protones. |
| **FL en riego por goteo** *(Control de Salinidad)* | $FL = CE_a / (2\,CE_e)$. | Según Rhoades / FAO-29, en RLAF el denominador usa $\max(CE_e)$ (salinidad al 0% de rendimiento), no el umbral al 100%. |
| **Efecto del viento en ET** *(Necesidades Hídricas)* | Decía que el viento "enfría la superficie y disminuye la evaporación". | **Al revés:** el viento remueve la capa límite de vapor saturado y **aumenta** la evapotranspiración (como demuestra el término aerodinámico de Penman–Monteith), especialmente en climas áridos. |
| **Unidades de CEa** *(Calidad de Agua)* | Anotaba $dS/m = \mu S/cm \times 1000$. | $1\text{ dS/m} = 1000\text{ }\mu\text{S/cm}$; para pasar de $\mu S/cm$ a $dS/m$ se **divide** entre 1000. |
| **Tabla CSR (Eaton)** *(Calidad de Agua)* | Escribió `> 0 (valores negativos)`. | Los valores negativos sin peligro de sodio son **`< 0`**. |
| **Tabla de fertilizantes** *(Fertirriego)* | Urea con CE de 482 dS/m; Nitrato de Amonio con reacción "Básica"; solubilidad de $Mg(NO_3)_2$ bajaba de 760 (10°C) a 710 (20°C). | Urea pura es neutra y casi no conduce electricidad hasta hidrolizarse; el Nitrato de Amonio tiene efecto residual **ácido** en el suelo por nitrificación del $NH_4^+$; la solubilidad del nitrato de magnesio crece con la temperatura (665 → 710 → 760 → 800 g/L). |
| **Fórmula de TR con área** *(Programación Riego)* | $P_s = (\#goteros \times Q_e)/1000$ ($m^3/h$ para área $A$) pero $TR = N_t / P_s$ con $N_t$ en $m^3/ha/d$. | Solo coincide si $A = 1\text{ ha}$. En código se trabaja con $P_s(\text{mm/h}) = \frac{Q_e \cdot n_{lat}}{S_l \cdot S_g}$ y $TR = N_t(\text{mm/d})/P_s(\text{mm/h})$, o multiplicando $N_t(\text{m}^3/\text{ha})\times A$. |
| **Porosidad y Da** *(Suelo–Agua–Planta 1)* | $P = 1 - Da/Dp \times 100$ sin paréntesis; usó símbolo $\theta_v$ en cuadro de $D_a$. | Programar siempre $P(\%) = (1 - D_a/D_p)\times 100$ y usar el símbolo $D_a$. |
| **Salinidad Lima** *(Introducción)* | Superficie agrícola 45,642 ha (repetida de Áncash) vs afectada 49,785 ha. | Marcar como dato histórico de referencia ONERN 1986 con error tipográfico de origen. |

## 2. Datos de Contexto Perú Actualizados
- **Glaciares del Perú:** el curso cita ANA (2014) con 42.64% de pérdida respecto a 1970. El inventario reciente del **INAIGEM** ya reporta una pérdida acumulada de **59.15%** de superficie glaciar entre 1962 y 2024.
- **Población y presión en la vertiente del Pacífico:** los datos INRENA (1995) muestran ~18.4 millones en la vertiente del Pacífico; actualmente supera los ~22 millones manteniendo el mismo ~1.8% de agua superficial disponible, lo que hace aún más crítica la tecnificación.

## 3. Capa Moderna de Campo (para el cajón "Puente a Campo Actual")
Complementa cada unidad clásica con herramientas hoy estándar en agroexportación y agricultura tecnificada:
1. **Sensores de humedad volumétrica y CE en continuo (FDR / TDR / sondas capacitivas multinivel):** permiten ver gráficamente el avance del frente húmedo a 10, 20, 30, 50 y 70 cm y cortar el riego justo antes de percolar, superando el límite de cavitación (~80 cb) del tensiómetro clásico.
2. **Monitoreo fisiológico de planta y Riego Deficitario Controlado (RDC):** uso de **cámara de presión (Scholander)** para medir potencial hídrico xilemático ($\Psi_{xil}$), dendrómetros y termometría infrarroja ($CWSI$) para gestionar estrés controlado en palto, vid, cítricos y arándano (mejorando calidad de fruto y ahorrando 15–25% de agua).
3. **Coeficiente de cultivo dual ($K_c = K_{cb} + K_e$) y teledetección (NDVI):** separa la evaporación del suelo húmedo ($K_e$) de la transpiración del dosel ($K_{cb}$), crucial en frutales con riego localizado y cobertura parcial, y ajusta $K_c$ en tiempo real con índices espectrales satelitales y clima diario.
4. **Riego por pulsos y manejo en sustratos:** dividir la dosis diaria en 2 a 6 pulsos cortos en Regosoles arenosos costeros o en bolsas/contenedores (arándano, fresa, hortalizas) para evitar percolación profunda y controlar % de drenaje y $\Delta CE$ (CE drenaje − CE entrada).
5. **Eficiencia energética del bombeo ($kWh/m^3$):** relación entre caudal, altura dinámica total ($ADT$), eficiencia de bomba/motor y uso de variadores de frecuencia (VFD) para minimizar el costo eléctrico por hectárea regada.
