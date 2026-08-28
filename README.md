# DIESEL CFO - TABLERO EJECUTIVO DE CONTROL FINANCIERO

> **Diseño de Vanguardia**: Interfaz moderna con estética *Dark Futuristic Glassmorphism*, halos neón dinámicos, reloj en tiempo real, anillos SVG Donut, ondas de tendencia y simulador de estrés financiero a 30 días para empresas de distribución de diesel y combustibles.

---

## 🌟 Características Principales de la Nueva Interfaz

1. **Estética Dark Glassmorphism Premium**:
   - Fondo oscuro profundo con resplandores radiales ambientales (azul neón y ámbar cálido).
   - Tarjetas translúcidas con desenfoque de fondo (*backdrop blur*), bordes iluminados y micro-interacciones suaves.
2. **Dock / Barra de Navegación Lateral**:
   - Acceso directo al Dashboard, Matriz de KPIs, Simulador de Estrés 30D, Agenda de Pagos, Operaciones y Ajustes.
   - Selector de tema claro/oscuro y perfil directivo.
3. **10 Tarjetas Modulares Ejecutivas**:
   - **Hero Greeting & Sparkline**: Saludo al Director, lema, reloj en vivo (`07:45 PM`) y gráfico de onda SVG resplandeciente.
   - **Date & Weather / Diesel Price**: Fecha actual, clima (`27° Cloudy`) e índice de terminal Tuxpan (`$22.10/L`).
   - **Productivity / Salud Financiera**: Anillo Donut SVG con degradado cian-magenta, métrica `78% - Great Progress!` y contador de tareas.
   - **Focus Timer / Cash Runway**: Anillo naranja con degradado, `25:00 / 24 Días ($1.85M en Bancos)` y botón píldora interactivo `▶ Start`.
   - **Tasks / Compromisos Críticos**: Checklist interactivo con checkboxes que actualizan el porcentaje de productividad y el anillo Donut en vivo.
   - **Current Mood / Nivel de Liquidez**: Indicador `Focused`, onda senoidal neón animada y semáforo de riesgo bajo.
   - **Weekly Activity / Volumen Semanal**: Gráfico de barras neón de Lun-Dom con tooltip interactivo de horas y volumen pico (`7.8h / 142k L`).
   - **Shortcuts / Accesos Rápidos**: Cuadrícula 2x3 para registrar ventas, cobros, pagos, abrir proyección, exportar Excel y ver diagnóstico.
   - **Upcoming Events / Agenda**: Tarjetas con fecha destacada (`25 MAY`, `26 MAY`, `28 MAY`) y semáforos de colores.
   - **System Status / Eficiencia**: Donut `92% Optimal` y 3 barras de progreso iluminadas para cobertura, cobranza y margen.
4. **Simulador de Estrés 30D**:
   - Sliders para simular retraso de clientes en días, variación de costo compra $/L y variación de volumen de venta.
   - Gráfico dinámico interactivo con Chart.js y umbral de seguridad de caja mínima.
5. **Generador y Exportador Excel (.xlsx)**:
   - Descarga directa en un clic con fórmulas y formato profesional usando SheetJS.
6. **Soporte PWA Offline**:
   - Instalable en Android, Windows, Mac y iPhone.

---

## 📁 Estructura del Proyecto

```
c:\PROGRAMACIÓN\PROYECTO FINANCIERO\
├── index.html                  # Tablero principal con diseño dark glassmorphism
├── styles.css                  # Hoja de estilos con efectos neón y responsividad
├── app.js                      # Motor interactivo de gráficos, SVGs, reloj y modales
├── data_manager.js             # Base de datos local y exportador Excel SheetJS
├── manifest.json               # Configuración de Progressive Web App (PWA)
├── sw.js                       # Service Worker para funcionamiento sin conexión
├── vercel.json                 # Configuración de despliegue en Vercel
├── App_Web_PWA_Android/        # Código sincronizado de la Web App
├── App_Nativa_Kotlin_Android/  # Proyecto nativo en Android Studio (Jetpack Compose)
├── Documentacion_CFO/          # Guía estratégica del CFO con fórmulas y matrices
└── Plantilla_Excel/            # Plantilla CSV para hoja de cálculo
```
