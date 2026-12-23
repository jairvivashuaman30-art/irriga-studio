# Unidad III: Relaciones Hídricas Suelo–Planta–Atmósfera e Infiltración

## 1. El Suelo como Sistema Trifásico, Textura y Estructura
- **Composición ideal (volumen):** 50% fase sólida (45% mineral + 5% orgánica), ~25% fase líquida (solución suelo), ~25% fase gaseosa (espacio aéreo mínimo deseable **>12%**).
- **Variación por textura (ejemplo del curso):**
  - *Arenoso:* 64% sólidos, 9% agua, 27% aire.
  - *Franco:* 55% sólidos, 28% agua, 17% aire.
  - *Arcilloso:* 48% sólidos, 46% agua, 6% aire (riesgo de anoxia).
- **Textura (inalterable):** Arena gruesa (2.00–0.50 mm), Arena fina (0.50–0.05 mm), Limo (0.05–0.002 mm), Arcilla (<0.002 mm). Triángulo textural USDA.
- **Correlaciones empíricas mostradas en clase:** $CC(\%bm) = 0.5905(\text{\%Arcilla}) + 12.904$ ($R^2=0.796$); $PMP(\%bm) = 0.2909(\text{\%Arcilla}) + 6.0648$ ($R^2=0.754$); $K_{sat} = 0.1701 e^{0.0648(\%Arena)}$.
- **Estructura (USDA-NRCS 2007 — modificable por manejo):**
  - *Sin estructura:* grano simple, masivo.
  - *Con estructura:* **Granular** (infiltración rápida $>50\text{ mm/h}$), **Bloques** (moderada $15\text{–}25\text{ mm/h}$), **Prismática** (moderada $15\text{–}25\text{ mm/h}$), **Columnar** (desmoronamiento por Na, nefasta, lenta $<5\text{ mm/h}$), **Laminar** (eje horizontal, mal drenaje, lenta $<5\text{ mm/h}$).

## 2. Propiedades del Agua, Estados y Porosidad
- **Molécula dipolar** (ángulo $104.5^\circ$): alto calor específico ($1\text{ cal/g}$), elevado calor de vaporización ($540\text{ cal/g}$), cohesión y adhesión (esferas de hidratación).
- **Estados del agua en el suelo:**
  1. *Gravitacional* (no útil, drena por gravedad): escurrimiento rápido (poros $>50\text{ }\mu\text{m}$) y lento ($10\text{–}50\text{ }\mu\text{m}$).
  2. *Capilar* (poros $10\text{–}0.2\text{ }\mu\text{m}$): reserva útil para las plantas.
  3. *Higroscópica* (poros $<0.2\text{ }\mu\text{m}$): adherida fuertemente, no aprovechable.
- **Constantes hídricas:**
  - **Capacidad de Campo (CC):** máxima retención tras drenaje libre; estandarizada a **0.33 bar (330 hPa, pF 2.5)**.
  - **Punto de Marchitez Permanente (PMP):** **15 bar (15,000 hPa, pF 4.2)**.
  - **Agua Disponible (AD):** $AD = CC - PMP$.
- **Clasificación de poros (Sandoval et al., 2012):** PDR ($>50\text{ }\mu\text{m}$, 0–60 hPa, pF 0–1.8), PDL ($50\text{–}10\text{ }\mu\text{m}$, 60–330 hPa, pF 1.8–2.5), PAU ($10\text{–}0.2\text{ }\mu\text{m}$, 300–15,430 hPa, pF 2.5–4.2), PAI ($<0.2\text{ }\mu\text{m}$, $>15,430\text{ hPa}$, pF $>4.2$). El **pie de arado** colapsa los macroporos a 25–35 cm limitando raíces y drenaje.

## 3. Las 7 Variables Hidrodinámicas y Lámina de Riego
1. **Humedad gravimétrica:** $\theta_g(\%) = \frac{M_w}{M_{ss}}\times 100 = \frac{M_{sh} - M_{ss}}{M_{ss}}\times 100$
2. **Densidad aparente:** $D_a = \frac{M_{ss}}{V_t}$ ($g/cm^3$) | **Densidad de partícula:** $D_p = \frac{M_{ss}}{V_s}$ (típica $2.65\text{ g/cm}^3$).
3. **Humedad volumétrica:** $\theta_v(\%) = \frac{V_w}{V_t}\times 100 = \theta_g \times \frac{D_a}{D_w}$
4. **Porosidad total (paréntesis corregidos):** $P(\%) = \left(1 - \frac{D_a}{D_p}\right) \times 100$
5. **Espacio aéreo:** $E_a(\%) = P - \theta_v$
6. **Lámina de agua:** $L_a = \frac{V_w}{A} = \frac{\theta_v}{100} \times Z = \frac{\theta_g}{100} \times \frac{D_a}{D_w} \times Z$ *(equivalencia: $1\text{ mm} = 10\text{ m}^3/\text{ha}$; $1\text{ cm} = 100\text{ m}^3/\text{ha}$)*.
7. **Punto de saturación:** $S = P$.

### Umbral de Riego ($p$) y Agua Fácilmente Aprovechable ($AFA$)
- $AFA = p \times ADT$. Varía de 0.30 (raíces superficiales, $ET_c > 8\text{ mm/d}$) a 0.70 (raíces profundas, $ET_c < 3\text{ mm/d}$).
- **Ajuste FAO-56 por demanda evaporativa:** $p = p_{tabla} + 0.04(5 - ET_c)$ (acotado entre 0.10 y 0.80).
- **Lámina de Riego ($L_r$) con pedregosidad ($P_{ped}\%$):**
  - Base gravimétrica: $L_r = \frac{CC_g - PMP_g}{100} \times \frac{D_a}{D_w} \times Z \times \left(1 - \frac{P_{ped}}{100}\right) \times p$
  - Base volumétrica: $L_r = \frac{CC_v - PMP_v}{100} \times Z \times \left(1 - \frac{P_{ped}}{100}\right) \times p$
  - Para **suelos estratificados**, se suma $L_r$ de cada horizonte hasta la profundidad efectiva radicular.

## 4. Curva Característica y Potencial Hídrico ($\Psi_w$)
- **Curva característica:** relaciona $\theta_v$ vs tensión $\Psi_m$ (bar, hPa o $pF = \log_{10}(\text{hPa})$). Suelos arcillosos retienen más agua a igual tensión pero su PMP también es alto; suelos francos maximizan agua fácilmente disponible sin asfixia.
- **Potencial hídrico total:** el agua se mueve siempre de mayor (menos negativo) a menor (más negativo) potencial total:
  $$\Psi_w = \Psi_g + \Psi_m + \Psi_p + \Psi_s$$
  1. **Osmótico ($\Psi_s$):** debido a solutos; $\Psi_s\text{ (bar o atm)} \approx -0.36 \times CE_e$.
  2. **Gravitacional ($\Psi_g$):** por altura respecto al plano de referencia ($\Psi_g = h$ en energía/peso o $\rho_w g h$ en Pa).
  3. **De presión ($\Psi_p$):** solo en suelos saturados bajo nivel freático ($\Psi_p > 0$; excluyente con $\Psi_m$). Se mide con piezómetros.
  4. **Matricial ($\Psi_m$):** solo en suelos no saturados ($\Psi_m < 0$, fuerzas capilares/adsorción). Se mide con **tensiómetro** en centibares ($1\text{ cbar} = 0.01\text{ bar} = 10\text{ cm }H_2O$).
- **Interpretación del Tensiómetro:**
  - **0–10 cb:** agua libre / saturado.
  - **10–20 cb:** humedad óptima de mínimo esfuerzo.
  - **30–60 cb:** rango de inicio de riego según textura (menor en arenosos, mayor en arcillosos).
  - **>70 cb:** estrés hídrico, riesgo de cavitación del tensiómetro (>80 cb).
- **Corrección por columna de agua del tensiómetro:** $\Psi_t(\text{cm}) = -L_{vac}(\text{cb})\times 10 + (Z_g + Z_c)$ (ejemplo: lectura 12 cb, $Z_g=20\text{ cm}$ sobre superficie, $Z_c=50\text{ cm}$ profundidad → $\Psi_t = -120 + 70 = -50\text{ cm} = -5\text{ cb}$).

## 5. Infiltración y Modelo de Kostiakov (Doble Anillo)
- **Zonas del perfil durante infiltración:** zona de saturación → zona de transición → zona de transmisión → zona de mojado → frente de mojado.
- **Factores que afectan VI:** textura y estructura, humedad inicial (a mayor humedad inicial, menor VI inicial), estratificación, laboreo y MO (aumentan VI), compactación (reduce VI).
- **Ecuaciones de Kostiakov:**
  - Velocidad de infiltración: $VI = a\,T_o^b$ ($\text{cm/h}$, con $T_o$ en min y $-1 < b < 0$).
  - Lámina infiltrada acumulada: $I = A\,T_o^B$ ($\text{cm}$, con $T_o$ en min).
  - Relación analítica (con $VI$ en cm/h, $I$ en cm y $T_o$ en min):
    $$A = \frac{a}{60(b+1)} \quad , \quad B = b + 1 \quad \Longleftrightarrow \quad a = 60\,A\,B \quad , \quad b = B - 1$$
- **Velocidad de Infiltración Básica ($VI_b$):** punto donde el cambio relativo de VI es $\le 10\%$ por hora:
  $$T_b\text{ (min)} = -600\,b \quad ; \quad VI_b\text{ (cm/h)} = a\,(-600\,b)^b$$
- **Valores referenciales $VI_b$ (Brouwer et al., 1988):** Arcillosa $<5\text{ mm/h}$ | Franco arcillosa $5\text{–}10$ | Franca $10\text{–}20$ | Franco arenosa $20\text{–}30$ | Arenosa $>30\text{ mm/h}$.
- **Formato de campo (Cuestionario 8):** Hora, Tiempo parcial y acumulado (min), Lectura regla (cm), Lámina infiltrada parcial y acumulada (cm), VI instantánea y promedio (cm/h); regresión potencial con $r^2$.

## 6. Ejercicios Resueltos y Propuestos de la Unidad III
1. **Cubo de suelo 12×12×12 cm ($V=1728\text{ cm}^3, A=144\text{ cm}^2$):** $M_{sh,CC}=3034.41\text{ g}$ ($M_w=476.97\text{ g}$), $M_{sh,PMP}=2783.80\text{ g}$ ($M_w=226.36\text{ g}$) → $M_{ss}=2557.44\text{ g}$, $\theta_{g,CC}=18.65\%$, $\theta_{g,PMP}=8.85\%$, $D_a=1.48\text{ g/cm}^3$, $\theta_{v,CC}=27.60\%$, $\theta_{v,PMP}=13.10\%$, $AD=14.50\%$, $P=44.15\%$, $E_a=16.55\%$.
2. **Papa:** $CC_g=27\%, PMP_g=13\%, D_a=1.35, Z=50\text{ cm}, p=0.30 \implies AD=9.45\text{ cm}, L_r=\mathbf{28.35\text{ mm}} = 283.5\text{ m}^3/\text{ha}$.
3. **Vid 3 horizontes ($p=0.55$, base masa):** 0–31 cm ($CC=39, PMP=21, D_a=0.93$), 31–50 cm ($CC=44, PMP=26, D_a=1.15$), 50–90 cm ($CC=35, PMP=23, D_a=1.09$).
4. **Maceta 2 L ($M_{sh}=3.2\text{ kg}$):** submuestra húmeda 63 g, seca 52 g, cápsula 10 g, $D_p=2.65$ → $\theta_g = (63-52)/(52-10) = 26.19\%$, $M_{ss,total}=2.536\text{ kg}$, $D_a=1.268\text{ g/cm}^3$, $\theta_v=33.21\%$, $P=52.15\%$.
5. **Saturación 25 cm:** $D_a=1.4, \theta_g=20\%, D_p=2.65 \implies P=47.17\%, \theta_v=28.0\%, E_a=19.17\% \implies L_{sat} = 0.1917 \times 25 = \mathbf{4.79\text{ cm}}$.
6. **Suelo homogéneo 70 cm:** $PMP_g=14\%$, muestra a CC ($M_{sh}=366, M_{ss}=300, V=230\text{ cm}^3$) → $\theta_{g,CC}=22\%, D_a=1.304\text{ g/cm}^3, L_{CC}=20.09\text{ cm}, L_{AD}=7.30\text{ cm}$.
7. **Jardín césped 5×4 m ($20\text{ m}^2$), $Q=0.25\text{ L/s}$, $Z_r=10\text{ cm}$, $D_a=1.25$:** datos plato de presión (0.33 bar: 46.2/35.0 g → $CC_g=32\%$; 15 bar: 43.7/38.0 g → $PMP_g=15\%$) → $AD = 0.17\times 1.25\times 100 = 21.25\text{ mm} = 425\text{ L} \implies t = 425/0.25 = 1700\text{ s} = \mathbf{28\text{ min }20\text{ s}}$.
8. **Predio 6 ha con duripán a 90 cm:** 0–40 cm ($D_a=1.32, CC=31.4, PMP=15.7, P_w=22.4, Ped=12\%$) y 40–90 cm ($D_a=1.38, CC=28.6, PMP=14.3, P_w=24.5, Ped=15\%$). *(Ejercicio 6 Socabaya tenía tabla en imagen original no extraíble; usable como plantilla editable).*
9. **Tensiómetros en ladera 30%:** $T_1=45\text{ cb}$ (arriba), $T_2=35\text{ cb}$ (abajo). Equilibrio $\Psi_{t1}=\Psi_{t2} \implies \Delta\Psi_g = -100\text{ cm}$. Pendiente 30% → $D_{horiz}=333.33\text{ cm}$ → distancia inclinada $d = \sqrt{333.33^2 + 100^2} = \mathbf{348\text{ cm}}$.
10. **Perfil en equilibrio con nivel freático a 80 cm:** $\Psi_w = -80\text{ cm}$ constante en todo el perfil (a 0 cm: $\Psi_g=0, \Psi_m=-80$; a 30 cm: $-30, -50$; a 60 cm: $-60, -20$; a 80 cm: $-80, 0$; a 110 cm: $-110, \Psi_p=+30$; a 150 cm: $-150, \Psi_p=+70$).
11. **Infiltración Kostiakov:**
    - Caso 1: $I = 0.587\,T_o^{0.51}$, $I=8.4\text{ cm} \implies T_o = (8.4/0.587)^{1/0.51} = \mathbf{184.5\text{ min}}$.
    - Caso 2: $VI = 23.0\,T_o^{-0.52}$ (cm/h), $Z=90\text{ cm}, CC_v=32\%, PMP_v=16\%, p=0.50 \implies L_a = 7.2\text{ cm}$. Integrando: $I = \frac{23}{60\times 0.48} T_o^{0.48} = 0.7986\,T_o^{0.48} \implies T_o = (7.2/0.7986)^{1/0.48} = \mathbf{97.7 \approx 98\text{ min}}$.
