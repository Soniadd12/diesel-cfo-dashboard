# Guía Integral del Tablero de Control Financiero (CFO) para Distribución de Diesel

> **MODO DEMO OFFLINE — DATOS SINTÉTICOS**: Este documento y las fórmulas contenidas en el proyecto utilizan métricas sintéticas y teóricas con fines demostrativos y de control de gestión.

Este documento contiene la estructura formal, la matriz de KPIs, el modelo predictivo de flujo de caja y la guía de implementación para el Director General.

---

## 1. Diagnóstico del Negocio de Diesel
- **Margen Unitario ($/L)**: En la comercialización de diesel, el margen neto suele oscilar entre **$1.20 y $2.20 MXN por litro**.
- **Descalce de Capital de Trabajo (Gap DSO vs DPO)**:
  - *Días Proveedor (DPO)*: Terminales de combustible (PEMEX/Valero/ExxonMobil) cobran de contado o con crédito estricto de 0 a 7 días.
  - *Días Cartera (DSO)*: Clientes industriales, mineros y transportistas exigen plazos de 15 a 45 días.
  - *Efecto*: La empresa financia a sus clientes con su propio capital de trabajo.

---

## 2. Matriz Maestra de KPIs

| Indicador | Fórmula Sencilla | Meta Óptima (Verde) | Alerta (Amarillo) | Crítico (Rojo) |
| :--- | :--- | :---: | :---: | :---: |
| **Cash Runway** | `Saldo Bancos / Gasto Promedio Diario` | > 21 Días | 10 a 20 Días | < 10 Días |
| **Margen Bruto Unitario** | `(Ventas - Costo Diesel - Flete) / Litros` | > $1.80 / L | $1.20 - $1.80 / L | < $1.20 / L |
| **Cobertura 30 Días** | `(Caja + Cobranza 30D) / Pagos Comprometidos` | > 1.30x | 1.00x - 1.29x | < 1.00x |
| **Descalce Financiero** | `Días Cobro (DSO) - Días Pago (DPO)` | ≤ 7 Días | 8 a 20 Días | > 20 Días |
| **Mermas en Tránsito** | `(Litros Cargados - Litros Entregados) / Cargados * 100` | < 0.30% | 0.30% - 0.60% | > 0.60% |

---

## 3. Modelo de Proyección de Pagos a 30 Días

Las 5 variables ineludibles:
1. **Compras de Diesel Programadas**: Viajes de pipas (20kL, 31kL o 62kL) $\times$ Costo terminal.
2. **Logística y Fletes**: Fletes fletados o diésel propio + casetas de peaje.
3. **Nómina y Operadores**: Quincenas los días 15 y 30.
4. **Obligaciones Fiscales**: IVA, ISR y retenciones los días 17 de cada mes.
5. **Mantenimiento Preventivo y Seguros**: Fondo semanal para pipas y pólizas ambientales.

---

## 4. Aplicaciones Disponibles en este Proyecto

- **App Web / PWA Android (`App_Web_PWA_Android/index.html`)**:
  - Lista para abrir inmediatamente en cualquier navegador o instalar en celulares Android como App con soporte sin conexión.
  - Simulador de estrés con deslizadores interactivos.
  - Exportador con 1 clic a Excel (.xlsx).
- **App Nativa Kotlin / Compose (`App_Nativa_Kotlin_Android/`)**:
  - Código fuente nativo en Kotlin y Jetpack Compose con Gradle listo para compilar en Android Studio.
