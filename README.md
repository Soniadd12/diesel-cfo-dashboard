# ⛽ Tablero de Control Financiero (Diesel CFO Dashboard) & App Móvil

Sistema integral de **Control de Gestión Financiera y Flujo de Caja a 30 Días** diseñado específicamente para empresas de **distribución y comercialización de diésel y combustibles**, permitiendo al Director General (CEO) identificar la "temperatura" y liquidez de la empresa en menos de 5 minutos.

---

## 📂 Contenido del Repositorio

| Carpeta / Archivo | Descripción |
| :--- | :--- |
| 📱 **`App_Web_PWA_Android/`** | **Aplicación Web Progresiva (PWA)** instalable en Android con soporte offline, semáforos ejecutivos en tiempo real, simulador de estrés a 30 días y exportador directo a Excel (.xlsx). |
| 🤖 **`App_Nativa_Kotlin_Android/`** | **Aplicación Nativa en Kotlin y Jetpack Compose** con Material 3, ViewModel reactivo y soporte para Android Studio. |
| 📑 **`Documentacion_CFO/`** | **Guía Estratégica del CFO** con la matriz completa de KPIs, fórmulas matemáticas de margen unitario ($/L), Cash Runway y gestión del descalce de capital de trabajo (DSO vs DPO). |
| 📊 **`Plantilla_Excel/`** | **Modelo de Flujo de Caja a 30 Días (CSV/Excel)** listo para abrir en Microsoft Excel o Google Sheets con proyecciones diarias de ingresos y compras de combustible. |

---

## 🎯 Matriz de Indicadores Clave (KPIs)

- **1. Cash Runway (Días de Supervivencia)**: `Saldo en Bancos / Gasto Promedio Diario` *(Meta: > 21 Días)*
- **2. Margen Bruto por Litro ($/L)**: `(Ingreso Total - Costo Diésel - Flete) / Litros Vendidos` *(Meta: > $1.80 / L)*
- **3. Cobertura de Pagos a 30 Días**: `(Saldo en Bancos + Cobranza Prevista) / Pagos Comprometidos` *(Meta: > 1.30x)*
- **4. Descalce Financiero (Working Capital Gap)**: `Días Cobro Cartera (DSO) - Días Pago Terminal (DPO)` *(Meta: ≤ 7 Días)*
- **5. Mermas y Faltantes en Tránsito (%)**: `(Litros Cargados - Litros Entregados) / Litros Cargados * 100` *(Meta: < 0.30%)*

---

## 🚀 Despliegue en Vercel

Este proyecto cuenta con archivo de configuración `vercel.json` en `App_Web_PWA_Android`.
Para desplegar en **Vercel**:
1. Entra a [https://vercel.com/new](https://vercel.com/new).
2. Importa el repositorio `Soniadd12/diesel-cfo-dashboard`.
3. Selecciona como **Root Directory** la carpeta `App_Web_PWA_Android`.
4. Haz clic en **Deploy**.
