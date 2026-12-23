# Unidad II: Control de Salinidad, Métodos de Riego, Emisores y Uniformidad

## 1. Control de Salinidad y Fracción de Lavado (FL)
- **Patrón de extracción de agua por las raíces:**
  - **Riego por gravedad:** 40% (primer cuarto), 30% (segundo), 20% (tercero), 10% (cuarto).
  - **Riego por goteo (alta frecuencia):** ~65% (estrato superior), 30% (intermedio), 5% (inferior).
- **Fracción de Lavado ($FL$):** proporción extra de agua aplicada para desplazar sales por debajo de la zona radicular y mantener una $CE_e$ objetivo.
  - **Riego por superficie / aspersión (Rhoades, 1976 / FAO-29):**
    $$FL = \frac{CE_a}{5\,CE_e - CE_a}$$
  - **Riego localizado de alta frecuencia (RLAF):**
    $$FL = \frac{CE_a}{2\,\max(CE_e)}$$
    *(Nota técnica: $\max(CE_e)$ es la salinidad donde el rendimiento cae a 0%; ver archivo 05 sobre la simplificación de diapositiva).*
- **Lámina de Riego Ajustada ($LA$):**
  $$LA\text{ (mm)} = \frac{ET_c\text{ (mm)}}{1 - FL}$$

### Problema Resuelto: Lavado en Maíz por Surcos
$CE_a = 3.2\text{ dS/m}$, $ET_c = 600\text{ mm}$. En maíz: $CE_e(100\%) = 1.7\text{ dS/m}$; $CE_e(90\%) = 2.5\text{ dS/m}$.
- Para **100% rendimiento:** $FL = 3.2 / (5\times 1.7 - 3.2) = \mathbf{60.38\%} \implies LA = 600 / (1 - 0.6038) = \mathbf{1,514.0\text{ mm}}$ (impráctico, riesgo de anegamiento).
- Para **90% rendimiento:** $FL = 3.2 / (5\times 2.5 - 3.2) = \mathbf{34.41\%} \implies LA = 600 / (1 - 0.3441) = \mathbf{914.6\text{ mm}}$.

## 2. Mezcla de Aguas para Riego
Objetivo: diluir un agua marginal (pozo salino) con un agua de buena calidad (canal) para ampliar área agrícola controlando $CE_m$ y $RAS_{mezcla}$.
$$CE_m = CE_{a1}\cdot P_1 + CE_{a2}\cdot P_2 \quad ; \quad P_1 + P_2 = 1$$
Relación de equilibrio Maas & Hoffman (1976) para $FL \approx 15\%$: $CE_e / CE_a = 1.5 \implies CE_{m,obj} = CE_e / 1.5$.

### Problema Resuelto: Mezcla Canal + Pozo en Maíz
- Agua superficial ($A_1$): $CE_{a1} = 0.35\text{ dS/m}$, $RAS = 0.44$ ($Ca=2.14, Mg=0.72, K=0.10, Na=0.53, CO_3=0.20, HCO_3=2.20, SO_4=0.68, Cl=0.44$).
- Agua subterránea ($A_2$): $CE_{a2} = 3.90\text{ dS/m}$, $RAS = 18.8$ ($Ca=3.54, Mg=2.88, K=0.42, Na=32.60, NO_3=1.10, HCO_3=10.75, SO_4=2.25, Cl=25.20, B=4.20$).
- Para 90% rendimiento ($CE_e = 2.5$): $CE_m = 2.5 / 1.5 = 1.66\text{ dS/m} \implies FL = 15.33\% \implies LA = 708.63\text{ mm}$.
- Proporciones: $1.66 = 0.35(1 - P_2) + 3.90\,P_2 \implies P_2 = \mathbf{36.9\%}$ subterránea y $P_1 = \mathbf{63.1\%}$ superficial.
- Recálculo iónico de la mezcla ($0.631\,A_1 + 0.369\,A_2$): $Ca=2.66$, $Mg=1.52$, $K=0.28$, $Na=12.36$, $NO_3=0.41$, $CO_3=0.13$, $HCO_3=5.35$, $SO_4=1.26$, $Cl=9.58\text{ mEq/L}$.
- $RAS_{mezcla} = 12.36 / \sqrt{(2.66 + 1.52)/2} = \mathbf{8.55}$ (bajó drásticamente desde 18.8; en la diapo aparece redondeado como 8.33).

## 3. Neutralización de Bicarbonatos y Peligro de Obturaciones en RLAF
### Acidificación del agua
- $1\text{ mEq/L}$ de ácido neutraliza $1\text{ mEq/L}$ de $HCO_3^-$.
- **Regla de seguridad:** neutralizar ~70% de $HCO_3^-$ o dejar al menos **0.5 mEq/L** de reserva alcalina; remover >90% agota la capacidad tampón y desploma el pH a ~4.
- **Fórmula general:**
  $$\text{Dosis ácido (L)} = \frac{[HCO_3^-]\text{ (mEq/L)} \times f_{neut} \times V\text{ (m}^3\text{)} \times PE\text{ (mg/mEq)}}{\rho\text{ (kg/L)} \times (\text{pureza}/100) \times 1000}$$
- **Pesos equivalentes validados:** $HNO_3 = 63$, $H_2SO_4 = 49$, $HCl = 36.5$, $H_3PO_4 = \mathbf{98.0\text{ mg/mEq}}$ efectivo a pH 6–7 *(ver archivo 05: el valor 32.6 de la diapositiva subestima a 1/3 la dosis real)*.
- **Caso viñedo Carmenere:** pH 7.2, $HCO_3^- = 1.25\text{ mEq/L}$, $V = 3000\text{ m}^3$, neutralizar 70% con $H_3PO_4$ ($\rho = 1.7\text{ kg/L}$, pureza 90%).

### Tipos de Obturaciones en RLAF y Tratamiento
1. **Física:**
   - *Origen interno grueso (arenas/limos):* caudal cae rápido → prefiltrado (desarenadores, hidrociclones).
   - *Origen interno fino (coloides):* sedimentan lentamente → filtración con abertura $\le 1/10$ del diámetro de paso del emisor (malla/anillas/grava).
   - *Origen externo (sifonamiento por cierre rápido de válvulas o viento):* separar gotero del suelo, válvulas ventosa y lavado a mayor presión.
2. **Química:**
   - *Precipitación de carbonatos y sulfatos de Ca:* acidificar a $pH < 7.2$.
   - *Precipitación de Fe y Mn:* aireación mecánica o cloración con hipoclorito de sodio: $\text{ppm } Cl_2 = 0.65 \times \text{ppm } Fe$.
3. **Biológica:**
   - Algas, bacterias ferrosas ($Fe > 0.4\text{ ppm}$) y geles manganosos ($Mn > 0.1\text{ ppm}$) → tratamiento con cloración y cobertura de reservorios.

---

## 4. Cuestionario 1: Sistemas y Métodos de Riego (Casos de Campo)
### Matriz comparativa (Surcos, Melgas, Aspersión, Goteo)
- **Surcos:** inversión baja, mano de obra alta, energía baja/nula (gravedad), pendiente máx. ~2–3% (en contorno más).
- **Melgas:** inversión baja–media (nivelación), mano de obra media–alta, energía baja/nula, pendiente máx. ~0.5–2% (y 0% transversal).
- **Aspersión:** inversión media–alta, mano de obra media–baja, energía alta (presión 2–4 bar), pendiente máx. hasta 15–20% (suelos ondulados).
- **Goteo:** inversión alta, mano de obra baja, energía media (presión 1–2 bar), pendiente prácticamente sin límite usando emisores autocompensantes.
- **Preguntas conceptuales:** (1) Objetivo de reemplazar un método: elevar eficiencia de aplicación, uniformidad, productividad por m³ y sostenibilidad del suelo. (2) No existe un "mejor método absoluto" en el Perú; depende de suelo, pendiente, disponibilidad/calidad de agua, energía, cultivo y rentabilidad.

### 4 Casos Clínicos de Selección de Método (Cuestionario 1)
- **Caso A:** Suelo 1 m, arcilloso (0–30 cm) y franco arcilloso (30–100 cm), 10 ha, pendiente 2%, **palto (5 ha) y naranja (5 ha)**, agua de canal. *(Recomendación técnica: goteo o microaspersión con filtrado adecuado y diseño por sectores/caudal bajo para evitar encharcamiento/Phytophthora en palto sobre suelo arcilloso).*
- **Caso B:** Profundidad 80 cm, **franco arenoso**, pendiente 0.5%, **papa**, agua de **pozo a 40 m**. *(Recomendación: goteo —o aspersión bien diseñada— prioritariamente goteo por alto costo energético de bombeo desde 40 m y alta permeabilidad del franco arenoso).*
- **Caso C:** Profundidad 40 cm (superficial), franco arcillo arenoso, pendiente 1.5%, **alfalfa**, agua de reservorio. *(Recomendación: aspersión, ideal para cobertura total densa de alfalfa en suelo poco profundo con riegos frecuentes y láminas ligeras).*
- **Caso D:** Profundidad 40 cm, arcilloso, **maíz**, pendiente **10%**, agua de **precipitaciones**. *(Recomendación: manejo de secano con surcos en contorno / conservación de suelos y cosecha de agua; si se suplementa riego en 10% pendiente, evitar gravedad convencional por erosión y optar por aspersión o goteo autocompensante).*

---

## 5. Práctica 4: Emisores, Coeficiente de Uniformidad (CU) y Bulbo Húmedo

### Hidráulica del Emisor
$$Q = K \cdot h^x$$
- $Q$: caudal de operación (L/h); $K$: coeficiente de descarga; $h$: presión a la entrada (m o bar); $x$: exponente de descarga (sensibilidad a presión: laminar = 1, microtubos 0.75–1, helicoidal 0.65–0.75, turbulento/laberinto = 0.5, vortex = 0.4, autocompensante = 0–0.4, ideal = 0).
- **Clasificación:** Bajo caudal (<16 L/h: goteros integrados, sobrelínea, interlínea, autocompensantes, cintas, exudación) vs Alto caudal (16–150 L/h: microaspersores, difusores, aspersores).
- **Fichas reales de referencia del curso:** Streamline X ($x=0.45\text{–}0.48$, filtración 130 µm / 120 mesh), Unyram autocompensante ($x=0$, 0.5–4.0 bar, 0.7–3.5 L/h), Katif sobrelínea autocompensante (2.3, 3.8, 8.4 L/h), microaspersor Modular (35–300 L/h con código de colores).

### Evaluación de Uniformidad (CU y Estadística)
- **Muestreo de campo:** 4 laterales (inicio, 1/3, 2/3 y final del subsector) × 4 goteros por lateral (inicio, 1/3, 2/3 y final del lateral) = **16 puntos** (o 32 puntos en lotes grandes).
- **Fórmula:**
  $$CU(\%) = \frac{\bar{Q}_{25\%\text{ más bajos}}}{\bar{Q}_{100\%}} \times 100$$
- **Escala CU:** 90–100% Excelente | 80–90% Bueno | 70–80% Aceptable | <70% Inaceptable.
- **Estadística complementaria:** $DE = \sqrt{\frac{\sum (x - \mu)^2}{N}}$ y $CV(\%) = \frac{DE}{\mu} \times 100$ ($\le 10\%$ homogéneo; $10\text{–}20\%$ moderado; $\ge 20\%$ heterogéneo).
- **Caso real 32 goteros Dripnet 2 L/h (3 min):** promedio $Q_{op} = 1.61\text{ L/h}$ (bajo respecto al nominal de 2 L/h → revisar presión o taponamiento), $DE = 0.18$, $CV = 11\%$, $CU = 85\%$ (Bueno).

### Bulbo de Humedecimiento ($D_h$ y profundidad $p$)
Depende de textura, estructura, caudal del emisor y tiempo de riego. Sirve para recalcular $TR$, elegir emisor, definir número de cintas por hilera y traslape entre goteros.
1. **Tabla de Keller (1978)** (emisor 4 L/h, raíces 0.8 m): ver `data_tablas_exactas.json` (0.50 m en ligera homogénea hasta 2.00 m en pesada en capas).
2. **Fórmulas Karmeli, Peri y Todes:** $d = a + b\cdot q$ según textura (gruesa $0.30+0.120q$ hasta fina $1.20+0.100q$).
3. **Fórmula de Zazueta (1992):** $d = 0.01\left(\frac{q\cdot r}{I}\right)^{1/3}$ ($q$ en L/h, $r$ profundidad raíces en m, $I$ infiltración básica en m/s).
4. **Método de campo (calicata):** se mide $D_h$ y $p$ a distintos volúmenes acumulados y se elige el volumen cuya profundidad cumpla:
   $$0.9\,p_r < p < 1.2\,p_r$$
   *Ejemplo naranja ($p_r = 1.10\text{ m}$):* rango $0.99 < p < 1.32\text{ m}$ → se selecciona $V = 32\text{ L}$ ($p = 1.22\text{ m}$, $D_h = 0.86\text{ m}$).
