# Unidad I: Química y Calidad del Agua para Riego

## 1. Composición del Agua de Riego
La calidad del agua está determinada por la **composición** y **concentración** de sus componentes:
- **Sólidos no disueltos (en suspensión):** arenas, limos, arcillas, materia orgánica, coloides y microorganismos.
  - En *riego localizado* deben eliminarse por filtrado (desarenadores, hidrociclones, filtros de grava/malla/anillas) para evitar obturaciones.
  - En *riego por superficie* los sedimentos pueden aportar fertilidad o modificar textura superficial.
  - **Desarenador de flujo horizontal:** $L = \frac{V_h}{V_s} \cdot h$, donde $L$ = longitud del canal (m), $h$ = altura (m), $V_h$ = velocidad horizontal (m/h), $V_s$ = velocidad de caída/sedimentación (m/h).
- **Sólidos disueltos (sales solubles):** cationes ($Ca^{2+}, Mg^{2+}, Na^+, K^+$), aniones ($Cl^-, SO_4^{2-}, HCO_3^-, CO_3^{2-}, NO_3^-$) y moléculas/elementos menores ($B$, metales pesados). Incrementan la salinidad y se expresan en $mEq\,L^{-1}$, $mg\,L^{-1}$ (ppm) o $CE_a$ ($dS\,m^{-1}$).
- **Clasificación USDA de partículas por diámetro equivalente:** Gravas (>2000 µm) | Arenas (2000–50 µm) | Limo (50–2 µm) | Arcilla (<2 µm) | Micelas coloidales (<1 µm hasta 10 Å) | Iones (<10 Å).

## 2. Los 6 Parámetros que Determinan la Calidad del Agua
1. **pH** (rango normal de aguas de riego: **6.5 – 8.4**).
   - **Efecto corrosivo:** oxígeno disuelto > 2 ppm, $STD > 1000\text{ ppm}$, pH ácido → deforma/reduce calibre de tuberías metálicas.
   - **Efecto incrustante:** $pH > 7.5$, presencia de $Ca^{2+}$ con $CO_3^{2-}$/$HCO_3^-$, o $Fe > 0.5\text{ ppm}$ → precipitación mineral y taponamiento.
   - **Dinámica del carbono según pH:** por debajo de pH 4.3 predomina $H_2CO_3$; entre 4.3 y 8.3 predomina $HCO_3^-$ (pico ~98% a pH 8.3); por encima de pH 8.3 aparece $CO_3^{2-}$.
2. **Concentración total de sales solubles ($CE_a$ a 25 °C):**
   - **Equivalencias exactas (corregidas):**
     - $1\text{ dS m}^{-1} = 1\text{ mmhos cm}^{-1} = 1000\text{ }\mu\text{S cm}^{-1} = 1000\text{ }\mu\text{mhos cm}^{-1}$
     - $STD\text{ (mg L}^{-1}\text{ o ppm)} \approx CE_a \times 640$
     - $STD\text{ (g L}^{-1}\text{)} \approx CE_a \times 0.64$
     - $\text{Suma de iones (mEq L}^{-1}\text{)} \approx CE_a \times 10$
     - $\text{Presión / Potencial osmótico } \Psi_o\text{ (bar)} = -0.36 \times CE_a$
     - $\text{ppm} = mEq\,L^{-1} \times PE$ (peso equivalente)
3. **Concentración de cationes y aniones:**
   - $Ca^{2+}$ y $Mg^{2+}$: esenciales; floculan arcillas y mejoran estructura física del suelo.
   - $Na^+$ y $K^+$: $NaCl$ y $Na_2SO_4$ son muy solubles; $Na_2CO_3$ y $NaHCO_3$ dispersan coloides y reducen infiltración.
   - $CO_3^{2-}$ y $HCO_3^-$: regulan poder tampón del pH; precipitan $Ca$ y $Mg$ aumentando el peligro relativo de $Na$.
   - $Cl^-$ y $SO_4^{2-}$: $Cl^-$ es muy soluble y tóxico en exceso; $SO_4^{2-}$ es nutriente abundante.
   - $NO_3^-$ (eutrofización si hay exceso), $B$ (microelemento esencial pero muy tóxico en exceso), $Fe$ y $Mn$ (solubles en forma divalente; al oxidarse química o biológicamente precipitan y tapan emisores).
4. **Relación de Adsorción de Sodio ($RAS$):**
   $$RAS = \frac{Na^+}{\sqrt{\frac{Ca^{2+} + Mg^{2+}}{2}}}$$
   (todos los iones en $mEq\,L^{-1}$). Mide el peligro de dispersión coloidal y pérdida de infiltración.
5. **Elementos tóxicos:**
   - **Sodio ($Na^+$):** quemaduras y amarillamiento foliar. Sensibles: frijol, palto, almendro, pecano, cítricos.
   - **Cloruros ($Cl^-$):** absorción pasiva, quemaduras desde puntas hacia bordes, defoliación.
   - **Boro ($B$):** manchas amarillas en ápices de hojas que avanzan al interior (ver tabla de sensibilidad en `data_tablas_exactas.json`: muy sensibles <0.5 mg/L como palto/limón hasta muy tolerantes 6–15 mg/L como espárrago/algodón).
   - **Metales pesados ($Cd, Cr, Pb, Co, As, Se, Al$):** origen antrópico (minería/industria); toxicidad severa a $< 1.0\text{ ppm}$.
6. **Sólidos en suspensión:** peligro de obturación física en emisores.

## 3. Los 4 Peligros de las Aguas de Riego
1. **Peligro de salinidad ($CE_a$):** efecto osmótico, reduce disponibilidad de agua.
2. **Peligro de sodicidad ($RAS$ + $CE_a$):** dispersión de arcillas, reduce velocidad de infiltración.
3. **Peligro de toxicidad ($Na, Cl, B$, metales pesados):** daño metabólico y foliar directo.
4. **Peligro de obturación (sedimentos, carbonatos, Fe/Mn, algas):** reduce caudal y uniformidad en RLAF.

## 4. Sistemas de Clasificación e Índices Avanzados
- **U.S. Salinity Laboratory (Richards, 1954):** 16 clases (`C1-S1` a `C4-S4`).
  - $C_1$: $<0.25$, $C_2$: $0.25\text{–}0.75$, $C_3$: $0.75\text{–}2.25$, $C_4$: $>2.25\text{ dS/m}$.
  - *Crítica clave del curso (UC 1972 / FAO):* El diagrama USSL 1954 traza las líneas de peligro de sodio inclinadas hacia abajo (asumiendo que a mayor salinidad aumenta el peligro de sodio), pero en realidad **las sales tienen efecto floculante**, por lo que a igual $RAS$, el riesgo de pérdida de infiltración es **menor** cuando la salinidad es mayor. Por eso FAO-29 evalúa $RAS$ y $CE_a$ en conjunto con pendiente invertida.
- **Directrices Universidad de California (1974) / FAO-29 (Ayers & Westcot, 1985/1988):** evalúa por separado Salinidad, Infiltración (matriz $RAS \times CE_a$), Toxicidad de iones específicos y Varios, clasificando en: *Ninguna*, *Ligera a Moderada* y *Severa* restricción (tabla completa en `data_tablas_exactas.json`).
- **Salinidad Potencial ($SP$):** peligro de las últimas sales que permanecen en solución cuando se agota 50% de humedad:
  $$SP = [Cl^-] + \frac{1}{2}[SO_4^{2-}]$$
  Clasificación ($mEq/L$): Buena $<3$ | Condicionada $3\text{–}15$ | No recomendable $>15$.
- **RAS Corregido / Modificado ($RAS^\circ$, Suárez 1981):** incorpora la precipitación o disolución de $Ca^{2+}$ por $HCO_3^-$ y $CE_a$:
  $$RAS^\circ = \frac{Na^+}{\sqrt{\frac{Ca^\circ + Mg^{2+}}{2}}}$$
  $Ca^\circ$ se interpola de la tabla de Suárez (`data_tablas_exactas.json`) usando $HCO_3^-/Ca^{2+}$ y $CE_a$.
- **Carbonato de Sodio Residual ($CSR$, Eaton 1954):**
  $$CSR = (CO_3^{2-} + HCO_3^-) - (Ca^{2+} + Mg^{2+})$$
  Clasificación ($mEq/L$, corregida): $<0$ Ninguno | $0\text{–}1.25$ Bajo | $1.25\text{–}2.50$ Medio | $>2.50$ Alto.
- **Índice de Saturación de Langelier ($ISL$):**
  $$ISL = pH_a - pH_c \quad ; \quad pH_c = (pK_2 - pK_c) + pCa + p(Alk)$$
  - $ISL \approx 0$ ($\pm 0.5$): agua equilibrada (óptima).
  - $ISL > 0$: tendencia incrustante (precipita $CaCO_3$).
  - $ISL < 0$: tendencia corrosiva.

## 5. Ejercicios Resueltos de la Unidad I

### Ejercicio A: Potencial total en suelos con distinta salinidad
Suelo uniforme a Capacidad de Campo ($\Psi_m = -0.33\text{ bar}$):
- Sector A ($CE = 1.0\text{ dS/m}$): $\Psi_o = -0.36\text{ bar} \implies \Psi_t = -0.33 + (-0.36) = -0.69\text{ bar}$.
- Sector B ($CE = 5.5\text{ dS/m}$): $\Psi_o = -1.98\text{ bar} \implies \Psi_t = -0.33 + (-1.98) = -2.31\text{ bar}$.
*Conclusión:* Con igual humedad gravimétrica/volumétrica, las plantas extraen agua con mucha mayor facilidad en A que en B.

### Ejercicio B: Masa de sal depositada por hectárea ($CE_a = 1.0\text{ dS/m} = 0.64\text{ g/L}$)
- **Surcos (lámina 1,176.47 mm = 11,764.7 m³/ha):** $11,764,700\text{ L} \times 0.64\text{ g/L} = \mathbf{7,529\text{ kg sal/ha}}$.
- **RLAF / Goteo (lámina 500 mm = 5,000 m³/ha):** $5,000,000\text{ L} \times 0.64\text{ g/L} = \mathbf{3,200\text{ kg sal/ha}}$.

### Ejercicio C: Interpretación completa de agua de pozo
Datos: pH = 7.55, CE = 3.80 dS/m, $Ca=12.3$, $Mg=7.58$, $K=0.07$, $Na=19.78$, $NO_3=2.47$, $CO_3=0.0$, $HCO_3=7.70$, $SO_4=2.34$, $Cl=27.20$ (mEq/L), $B=0.41\text{ mg/L}$.
- Balance iónico: $\Sigma\text{cat} = 39.73\text{ mEq/L} \approx \Sigma\text{an} = 39.71\text{ mEq/L}$ (análisis confiable).
- $RAS = 19.78 / \sqrt{(12.3+7.58)/2} = \mathbf{6.27}$.
- FAO-29: Salinidad **Severa** ($CE > 3.0$); Infiltración **Ninguna** ($RAS=6.27$ con $CE=3.80 > 1.9$); Toxicidad $Na$ **Moderada–Severa** y $Cl$ **Severa** ($27.2 > 10$); Boro **Ninguna** ($0.41 < 0.7$); pH **Normal**.
- $SP = 27.20 + 0.5(2.34) = \mathbf{28.37\text{ mEq/L}}$ (No recomendable, $>15$).
- $RAS^\circ$: $HCO_3/Ca = 7.70/12.3 = 0.63$ y $CE = 3.8 \implies Ca^\circ \approx 2.95 \implies RAS^\circ = 19.78/\sqrt{(2.95+7.58)/2} = \mathbf{8.62}$ (aún en zona "Sin reducción de infiltración" por alta $CE$).
- $CSR = (0 + 7.70) - (12.3 + 7.58) = \mathbf{-12.18\text{ mEq/L}}$ (Ningún peligro de carbonato residual).
