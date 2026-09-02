# ⛽ Tablero de Control Financiero (Diesel CFO Dashboard) & App Móvil

> [!IMPORTANT]
> **MODALIDAD ACTUAL: DEMO OFFLINE — DATOS SINTÉTICOS**
> Este software contiene métricas y datos de prueba generados sintéticamente con propósitos demostrativos de arquitectura para el sector de distribución de diésel y combustibles. **No ingrese datos reales de cuentas bancarias, fiscales o de clientes.**

Sistema integral de **Control de Gestión Financiera y Flujo de Caja a 30 Días** diseñado específicamente para directores generales (CEO) y directores de finanzas (CFO) en empresas de **distribución y comercialización de diésel**, permitiendo evaluar la "temperatura", liquidez y descalce financiero de la empresa en menos de 5 minutos.

---

## 📂 Contenido del Repositorio

| Carpeta / Archivo | Descripción |
| :--- | :--- |
| 📱 **`App_Web_PWA_Android/`** | **Aplicación Web Progresiva (PWA)** sincronizada, instalable en Android con soporte offline seguro, semáforos ejecutivos en tiempo real, simulador de estrés a 30 días y exportador protegido contra *Formula Injection*. |
| 🤖 **`App_Nativa_Kotlin_Android/`** | **Aplicación Nativa en Kotlin y Jetpack Compose** con Material 3, ViewModel reactivo, backups restringidos y minificación R8 para release. |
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

## 🛡️ Verificación de Seguridad y Calidad

Para ejecutar las pruebas automatizadas de seguridad, validación de esquemas y paridad de artefactos:

```bash
# 1. Verificar sintaxis
npm run check-syntax

# 2. Ejecutar suite de pruebas de seguridad y lógica
npm test

# 3. Comprobar sincronización PWA
npm run check-sync

# 4. Sincronizar cambios a la réplica PWA
npm run sync-pwa
```

---

## 🚀 Despliegue en Vercel

La aplicación está configurada con cabeceras de seguridad estrictas (CSP, HSTS, X-Frame-Options DENY, Permissions-Policy) en `vercel.json`.
Para desplegar en **Vercel**:
1. Entra a [https://vercel.com/new](https://vercel.com/new).
2. Importa el repositorio `Soniadd12/diesel-cfo-dashboard`.
3. Haz clic en **Deploy**.
