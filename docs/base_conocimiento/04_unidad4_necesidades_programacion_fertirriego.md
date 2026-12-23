# Unidad IV: Necesidades Hídricas, Programación del Riego y Fertirriego

## 1. Necesidades Hídricas de los Cultivos ($ET_0$, $K_c$ y $ET_c$)
- **Conceptos:** Crecimiento (aumento de número/tamaño celular), Desarrollo (sucesión de etapas morfológicas), Fenología (fases con requerimientos específicos de agua y nutrientes; Manual SENAMHI: papa 171 d, sandía, palto).
- **Fases FAO-56 del periodo vegetativo:**
  1. *Inicial:* siembra hasta ~10% cobertura del suelo ($K_{c,ini}$, domina evaporación del suelo).
  2. *Desarrollo:* 10% hasta 70–80% cobertura efectiva ($K_c$ sube linealmente).
  3. *Media estación:* cobertura efectiva hasta inicio de maduración ($K_{c,med}$, pico de transpiración).
  4. *Última estación:* inicio de maduración hasta cosecha ($K_{c,fin}$).
- **Determinación experimental de $K_c$ (Lisímetro de drenaje):**
  $$ET_c = R + P - D \pm \Delta SW \quad ; \quad K_c = \frac{ET_c}{ET_0}$$
  *(Caso arroz La Molina, Neira et al. 2020: lisímetro $100\times 100\times 80\text{ cm}$ con capas drenantes de arena fina, gruesa, confitillo y grava).*
- **Variables climáticas de la ET:** Radiación solar (fuente primaria), Temperatura del aire, Humedad relativa (déficit de presión de vapor), **Viento (aumenta la ET al remover capa límite húmeda — corregido)**, Presión atmosférica (altitud).
- **Evapotranspiración de Referencia ($ET_0$):** pasto hipotético bien regado, denso, uniforme, altura 0.12 m, suelo a CC.
- **Evapotranspiración del Cultivo:** $ET_c = K_c \times ET_0$ ($\text{mm/día}$).

### Métodos de Estimación de $ET_0$
1. **Tanque Evaporímetro Clase A (FAO-24):**
   - Cubeta de hierro galvanizado calibre 22, diámetro **120.7 cm**, altura **25.5 cm**, sobre tarima de madera a **15 cm** del suelo, nivel de agua 5–7.5 cm bajo borde, con pocillo estabilizador.
   - $ET_0 = K_p \times E_{pan}$ (tabla completa de $K_p$ para Caso A superficie cultivada y Caso B barbecho en `data_tablas_exactas.json`). Si hay cultivos >1 m cerca, $K_p$ sube +30% (seco/ventoso) o +5–10% (húmedo/calmo).
   - En el ejemplo de 30 días (ver JSON), con 10 m de hierba verde (Caso A), HR 50% (media) y viento moderado → $K_p = 0.70$.
2. **Penman–Monteith Modificado (FAO-56):**
   $$ET_0 = \frac{0.408\,\Delta(R_n - G) + \gamma\frac{900}{T+273}u_2(e_s - e_a)}{\Delta + \gamma(1 + 0.34\,u_2)}$$
   Software de apoyo clásico: CLIMWAT 2.0 + CROPWAT 8.0; estaciones automáticas (ej. Davis Vantage Pro 2).

### Caso Resuelto: Demanda Total de Maíz Morado en Lima (La Molina)
Siembra 1 de agosto, ciclo 164 días (ver `clima_lima_la_molina` y etapas en JSON):
- Emergencia–4 hojas (28 d, $K_c=0.50, ET_0=1.87$) → 26.18 mm
- Crecimiento inicial–10 hojas (35 d, $K_c=0.80, ET_0=2.24$) → 62.72 mm
- Crecimiento final–16 hojas (28 d, $K_c=1.05, ET_0=2.80$) → 82.32 mm
- Floración–fructificación (35 d, $K_c=1.25, ET_0=3.12$) → 136.50 mm
- Maduración (28 d, $K_c=1.05, ET_0=3.42$) → 100.55 mm
- Cosecha (10 d, sin riego) → **Total necesidad neta = 408.27 mm (4,082.7 m³/ha)**.

---

## 2. Programación del Riego Localizado de Alta Frecuencia (RLAF)
Secuencia operativa completa:
1. **Coeficiente de Localización ($K_l$):** para frutales/árboles jóvenes; si cultivo herbáceo o $FAS > 70\%$, usar $K_l = 1$.
   - Fracción de área sombreada: $FAS = \frac{\pi d^2 / 4}{\text{marco de plantación}}$.
   - 4 ecuaciones: **Aljbury** ($1.34\,FAS$), **Decroix** ($0.1 + FAS$), **Hoare** ($FAS + 0.5(1 - FAS)$), **Keller** ($FAS + 0.15(1 - FAS)$).
   - *Ejemplo palto 4° año:* copa $d = 1.0\text{ m}$ ($0.79\text{ m}^2$), marco $5\times 3 = 15\text{ m}^2 \implies FAS = 0.05 \implies$ Aljbury 0.07, Decroix 0.15, Hoare 0.53, Keller 0.19 (valor elegido $K_l = 0.17$).
   - $ET_{c,loc} = ET_0 \times K_c \times K_l$.
2. **Precipitación Efectiva ($P_e$, con $P_t$ mensual en mm):**
   - *USDA SCS:* si $P_t < 250\text{ mm} \implies P_e = P_t\frac{125 - 0.2\,P_t}{125}$; si $P_t \ge 250\text{ mm} \implies P_e = 125 + 0.1\,P_t$.
   - *FAO fiable:* si $P_t \le 70\text{ mm} \implies P_e = \max(0, 0.6\,P_t - 10)$; si $P_t > 70\text{ mm} \implies P_e = 0.8\,P_t - 24$.
   - En la Costa árida del Perú típicamente $P_e = 0$ y aporte freático $G_w = 0$.
3. **Necesidades Netas ($N_n$):** $N_n = ET_{c,loc} - P_e - G_w$.
4. **Necesidades Totales / Brutas ($N_t$):**
   $$N_t = \frac{N_n}{(1 - K) \times CU} \quad \text{donde } K = \max(1 - E_a,\; FL)$$
   Tablas de $E_a$ en climas áridos (0.85–1.00) y húmedos (0.65–1.00) según profundidad de raíces y textura en `data_tablas_exactas.json`.
5. **Precipitación del Sistema ($P_s$) y Tiempo de Riego ($TR$):**
   - Forma dimensionalmente limpia (independiente del área):
     $$P_s\text{ (mm/h)} = \frac{Q_e\text{ (L/h)} \times n_{lat/hilera}}{S_l\text{ (m)} \times S_g\text{ (m)}} \quad \implies \quad TR\text{ (h/día)} = \frac{N_t\text{ (mm/día)}}{P_s\text{ (mm/h)}}$$
   - En caudal total del sector de área $A$ (ha): $\#goteros = \frac{A\times 10000}{S_l}\times\frac{n_{lat}}{S_g}$, $Q_{sector}(\text{m}^3/\text{h}) = \frac{\#goteros \times Q_e}{1000}$, $TR = \frac{N_t(\text{m}^3/\text{ha})\times A}{Q_{sector}}$.
6. **Porcentaje de Suelo Mojado ($PSM$) y Frecuencia de Riego ($Fr$):**
   - $PSM(\%) = \frac{\text{Área mojada}}{\text{Área total}}\times 100$. Referencia: marco amplio (frutales) 25–35%; medio (<2.5 m) 40–60%; reducido 70–90%. *Ejemplo:* franja húmeda 0.38 m en hilera de 1.25 m → $PSM = 30.4\%$.
   - Lámina aprovechable localizada: $LA = \frac{CC - PMP}{100}\cdot\frac{D_a}{D_w}\cdot Z\cdot\left(1 - \frac{P_{ped}}{100}\right)\cdot UR \cdot \frac{PSM}{100}$.
   - **Frecuencia:** $Fr = \lfloor LA / N_n \rfloor$ (redondear siempre al entero inferior).

---

## 3. Fertirrigación
- **Definición:** aplicación de nutrientes disueltos en el agua de riego controlando inyección y dosificación en red.
- **Ventajas:** ahorro de fertilizantes (ver tabla de eficiencias: N sube de 15–50% a 50–80%, P de 5–30% a 30–40%, K de 30–40% a 40–60%), rápida corrección de deficiencias, menor mano de obra y menor lixiviación.
- **Desventajas:** riesgo de obturación por precipitados, aumento de salinidad (solución nutritiva en gotero normal 200–400 ppm, no exceder ~700 ppm de incremento salino), mayor costo de fuentes solubles.
- **Cuantitativa vs. Proporcional:**
  - *Cuantitativa* (dosis en kg/ha o L/ha): CE y pH varían en el tiempo; suelos francos, cultivos no intensivos, emisores $>1\text{ L/h}$, laterales $<100\text{ m}$.
  - *Proporcional* (concentración constante en ppm, mg/L o mEq/L): CE y pH estables; suelos arenosos/sustratos, cultivos intensivos, emisores $<1\text{ L/h}$, laterales $>100\text{ m}$.
- **Propiedades clave:** solubilidad (g/L vs temperatura 0–30 °C), índice salino (base $NaNO_3=100$: $NH_4NO_3=104.7$, Urea 75.4, $KNO_3$ 73.6, $K_2SO_4$ 46.1, MAP 29.9, MKP 8.4), reacción ácida/básica y compatibilidad química.
- **6 Reglas básicas de mezclas y esquema de 3 Tanques:**
  1. Llenar tanque al 50% con agua.
  2. Líquidos antes que sólidos solubles.
  3. Añadir lentamente con agitación.
  4. **Siempre ácido sobre agua**, jamás al revés.
  5. **Nunca mezclar Calcio con Sulfatos ni Fosfatos** (forma yeso $CaSO_4$ o fosfatos insolubles).
  6. Probar compatibilidad antes en frasco.
  - **Tanque A:** $Ca(NO_3)_2$, $Mg(NO_3)_2$, $KNO_3$, $NH_4NO_3$, quelatos.
  - **Tanque B:** $H_3PO_4$, MAP, MKP, $(NH_4)_2SO_4$, $K_2SO_4$, $MgSO_4$, $KNO_3$.
  - **Tanque C:** Ácidos ($HNO_3$, $H_2SO_4$).
- **Cantidad Máxima de Fertilizante por Salinidad ($CMA$):**
  $$CMA\text{ (kg)} = Q\text{ (m}^3\text{)} \times (C_m - C_{ar}) \quad \text{con } g\,L^{-1} = CE_a \times 0.64$$
- **Métodos de inyección:** Tanque fertilizador (concentración decreciente, bajas pérdidas de carga), Inyector Venturi (sin piezas móviles, buen caudal, **altas pérdidas de carga**), Bomba centrífuga/dosificadora (caudal constante, pérdida de carga nula).
- **Monitoreo del programa:** análisis foliar/peciolo, tensiómetros, extractores de solución de suelo (chupatubos), análisis de lixiviado y savia.

### Ejercicios Resueltos de Fertirriego
1. **Caso 1 (Proporcional — Potasio en 20 ha):** $10\text{ mEq/L}$ de $K^+$, riego 2 h, lámina $2.5\text{ mm/h}$.
   - Volumen agua: $2.5\times 10\times 2\times 20 = 1,000\text{ m}^3$.
   - $10\text{ mEq }K/L = 390\text{ mg }K/L = 390\text{ g }K/\text{m}^3 \xrightarrow{\times 1.2} 468\text{ g }K_2O/\text{m}^3 \implies 468\text{ kg }K_2O$.
   - Sulfato de potasio (50% $K_2O$): **936 kg SK**.
   - Solubilidad práctica 10% ($100\text{ kg/m}^3$): tanque mínimo **9.36 m³ → tanque de 10 m³**.
   - Tiempo inyección a 5,000 L/h: **1.872 h** (alcanza en 2 h de riego). A 2,000 L/h: **4.68 h** (NO alcanza; alerta crítica).
2. **Caso 2 (Cuantitativo — NPK en 12 ha):** dosis diaria $2\text{-}2\text{-}5\text{ kg/ha/día}$ → total $24\text{ kg N}, 24\text{ kg }P_2O_5, 60\text{ kg }K_2O$.
   - Nitrato de amonio (33% N, sol. 15%): **72.73 kg** → **484.9 L**.
   - Ácido fosfórico (61% $P_2O_5$, sol. 25%): **39.34 kg** → **157.4 L**.
   - Cloruro de potasio (60% $K_2O$, sol. 15%): **100.0 kg** → **666.7 L**.
   - Volumen total a inyectar: **1,308.9 L**. Con Venturi de 1,800 L/h → **0.73 h** (43.6 min).
