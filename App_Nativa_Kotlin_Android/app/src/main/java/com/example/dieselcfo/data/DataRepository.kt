package com.example.dieselcfo.data

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.text.NumberFormat
import java.util.Locale

/**
 * Repositorio de Datos Financieros para Diesel CFO
 *
 * SEGURIDAD:
 * - MODO DEMO OFFLINE — DATOS SINTÉTICOS.
 * - Este repositorio maneja datos únicamente en memoria con fines de demostración.
 * - No persistir credenciales ni datos financieros reales sin autenticación y cifrado.
 */

data class FinancialSummary(
    val bankBalance: Double = 1850000.0,
    val targetSellPrice: Double = 24.50,
    val baseDieselCost: Double = 22.10,
    val freightCostPerLiter: Double = 0.55,
    val dailyVolumeTarget: Int = 35000,
    val safetyCashThreshold: Double = 800000.0,
    val runwayDays: Int = 24,
    val unitMargin: Double = 1.85,
    val statusText: String = "ÓPTIMA",
    val statusColorHex: Long = 0xFF10B981, // Green
    val cfoAdvice: String = "Flujo de caja holgado. Margen unitario por litro saludable ($1.85/L). Capacidad para adquirir volumen adicional con descuento en terminal (Datos sintéticos demo)."
)

data class OperationRecord(
    val date: String,
    val litersSold: Int,
    val sellPrice: Double,
    val buyCost: Double,
    val freight: Double,
    val cashCollected: Double,
    val supplierPayments: Double,
    val shrinkagePercent: Double
) {
    val unitMargin: Double get() = sellPrice - buyCost - freight
    val totalMargin: Double get() = litersSold * unitMargin
}

data class ClientCredit(
    val id: String,
    val name: String,
    val termsDays: Int,
    val balanceDue: Double,
    val dueDay: Int,
    val riskScore: String
)

data class ProjectionDay(
    val dayNumber: Int,
    val startBalance: Double,
    val totalIn: Double,
    val totalOut: Double,
    val endBalance: Double,
    val isValley: Boolean = false,
    val status: String = "OK"
)

data class StressParameters(
    val delayDays: Int = 0,
    val costDelta: Double = 0.0,
    val volumeDeltaPercent: Int = 0
)

class DataRepository {

    private val _summary = MutableStateFlow(FinancialSummary())
    val summary: StateFlow<FinancialSummary> = _summary.asStateFlow()

    private val _operations = MutableStateFlow(getDefaultOperations())
    val operations: StateFlow<List<OperationRecord>> = _operations.asStateFlow()

    private val _clients = MutableStateFlow(getDefaultClients())
    val clients: StateFlow<List<ClientCredit>> = _clients.asStateFlow()

    private val _stressParams = MutableStateFlow(StressParameters())
    val stressParams: StateFlow<StressParameters> = _stressParams.asStateFlow()

    private val _projection = MutableStateFlow<List<ProjectionDay>>(emptyList())
    val projection: StateFlow<List<ProjectionDay>> = _projection.asStateFlow()

    init {
        recalculateAll()
    }

    fun updateStress(delayDays: Int, costDelta: Double, volumeDeltaPercent: Int) {
        _stressParams.value = StressParameters(delayDays, costDelta, volumeDeltaPercent)
        recalculateAll()
    }

    fun addOperation(op: OperationRecord) {
        val currentList = _operations.value.toMutableList()
        currentList.add(0, op)
        if (currentList.size > 30) currentList.removeAt(currentList.lastIndex)
        _operations.value = currentList

        // Actualizar saldo de banco
        val newBalance = _summary.value.bankBalance + (op.cashCollected - op.supplierPayments)
        _summary.value = _summary.value.copy(bankBalance = newBalance)
        recalculateAll()
    }

    fun resetToDefaults() {
        _summary.value = FinancialSummary()
        _operations.value = getDefaultOperations()
        _clients.value = getDefaultClients()
        _stressParams.value = StressParameters()
        recalculateAll()
    }

    fun recalculateAll() {
        val currentSummary = _summary.value
        val stress = _stressParams.value

        val effectiveVolume = currentSummary.dailyVolumeTarget * (1.0 + stress.volumeDeltaPercent / 100.0)
        val effectiveDieselCost = currentSummary.baseDieselCost + stress.costDelta
        val unitMargin = currentSummary.targetSellPrice - effectiveDieselCost - currentSummary.freightCostPerLiter

        // Runway
        val avgDailyBurn = 76000.0
        val runway = (currentSummary.bankBalance / avgDailyBurn).toInt().coerceAtLeast(0)

        // Status
        val (statusText, statusColor, advice) = when {
            currentSummary.bankBalance > 1200000 && unitMargin >= 1.80 && runway >= 21 ->
                Triple("ÓPTIMA", 0xFF10B981, "Flujo de caja holgado. Margen unitario por litro saludable ($${String.format(Locale.US, "%.2f", unitMargin)}/L). Capacidad para adquirir volumen adicional con descuento (Demo sintético).")
            currentSummary.bankBalance > 700000 && unitMargin >= 1.30 ->
                Triple("PRECAUCIÓN", 0xFFF59E0B, "Atención con la cobranza de clientes con crédito a 30 días. No demorar compras en terminal para evitar sobrecostos (Demo sintético).")
            else ->
                Triple("CRÍTICA", 0xFFEF4444, "Riesgo de iliquidez a corto plazo. Limitar créditos no esenciales y acelerar cobranza inmediata (Demo sintético).")
        }

        _summary.value = currentSummary.copy(
            unitMargin = unitMargin,
            runwayDays = runway,
            statusText = statusText,
            statusColorHex = statusColor,
            cfoAdvice = advice
        )

        // Calcular Proyección a 30 Días
        var runningBalance = currentSummary.bankBalance
        var lowestBalance = runningBalance
        var lowestDay = 1

        val projList = mutableListOf<ProjectionDay>()

        for (day in 1..30) {
            val start = runningBalance
            val cashSales = (effectiveVolume * 0.30 * currentSummary.targetSellPrice).toLong()

            var creditCollected = 0.0
            _clients.value.forEach { c ->
                if ((c.dueDay + stress.delayDays) == day) {
                    creditCollected += c.balanceDue
                }
            }
            if (creditCollected == 0.0) {
                creditCollected = (effectiveVolume * 0.70 * currentSummary.targetSellPrice * 0.85)
            }
            val totalIn = cashSales + creditCollected

            val dieselPurchase = if (day % 2 == 1) (effectiveVolume * 2 * effectiveDieselCost) else 0.0
            val freight = if (day % 2 == 1) (effectiveVolume * 2 * currentSummary.freightCostPerLiter) else 0.0
            val payroll = if (day == 15 || day == 30) 320000.0 else 0.0
            val maintenance = if (listOf(5, 12, 19, 26).contains(day)) 55000.0 else 0.0
            val taxes = if (day == 17) 580000.0 else 0.0
            val otherFixed = when (day) {
                1 -> 120000.0
                10 -> 150000.0
                else -> 15000.0
            }

            val totalOut = dieselPurchase + freight + payroll + maintenance + taxes + otherFixed
            runningBalance = start + totalIn - totalOut

            if (runningBalance < lowestBalance) {
                lowestBalance = runningBalance
                lowestDay = day
            }

            val status = when {
                runningBalance <= 0 -> "CRÍTICO"
                runningBalance < currentSummary.safetyCashThreshold -> "ALERTA"
                else -> "OK"
            }

            projList.add(
                ProjectionDay(
                    dayNumber = day,
                    startBalance = start,
                    totalIn = totalIn,
                    totalOut = totalOut,
                    endBalance = runningBalance,
                    status = status
                )
            )
        }

        // Marcar valle crítico
        val updatedProj = projList.map { p ->
            if (p.dayNumber == lowestDay) p.copy(isValley = true) else p
        }
        _projection.value = updatedProj
    }

    companion object {
        fun formatCurrency(amount: Double): String {
            val locale = Locale.Builder().setLanguage("es").setRegion("MX").build()
            val format = NumberFormat.getCurrencyInstance(locale)
            return format.format(amount)
        }

        private fun getDefaultOperations(): List<OperationRecord> = listOf(
            OperationRecord("2026-08-26", 39100, 24.50, 22.10, 0.56, 790000.0, 850000.0, 0.19),
            OperationRecord("2026-08-25", 37500, 24.50, 22.08, 0.55, 740000.0, 800000.0, 0.21),
            OperationRecord("2026-08-24", 41200, 24.45, 22.00, 0.55, 890000.0, 980000.0, 0.30),
            OperationRecord("2026-08-23", 28900, 24.60, 22.15, 0.55, 490000.0, 450000.0, 0.15),
            OperationRecord("2026-08-22", 34100, 24.50, 22.10, 0.58, 580000.0, 690000.0, 0.25)
        )

        private fun getDefaultClients(): List<ClientCredit> = listOf(
            ClientCredit("C1", "Transportes del Norte S.A. (Demo)", 21, 1850000.0, 6, "Bajo"),
            ClientCredit("C2", "Constructora y Pavimentos MX (Demo)", 30, 2400000.0, 14, "Medio"),
            ClientCredit("C3", "Agroindustrias del Bajío (Demo)", 15, 980000.0, 3, "Bajo"),
            ClientCredit("C4", "Minera Los Andes S.A. (Demo)", 28, 3200000.0, 22, "Bajo"),
            ClientCredit("C5", "Autotransportes Rápidos (Demo)", 7, 450000.0, 2, "Bajo"),
            ClientCredit("C6", "Flotillas Express B2B (Demo)", 15, 820000.0, 18, "Medio")
        )
    }
}
