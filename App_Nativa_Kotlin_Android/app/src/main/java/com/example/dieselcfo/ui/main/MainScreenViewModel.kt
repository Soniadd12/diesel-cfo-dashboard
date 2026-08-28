package com.example.dieselcfo.ui.main

import androidx.lifecycle.ViewModel
import com.example.dieselcfo.data.ClientCredit
import com.example.dieselcfo.data.DataRepository
import com.example.dieselcfo.data.FinancialSummary
import com.example.dieselcfo.data.OperationRecord
import com.example.dieselcfo.data.ProjectionDay
import com.example.dieselcfo.data.StressParameters
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

enum class NavTab {
    DASHBOARD,
    PROJECTION_30D,
    KPIS,
    CAPTURE,
    REPORT
}

class MainScreenViewModel(
    private val dataRepository: DataRepository = DataRepository()
) : ViewModel() {

    val summary: StateFlow<FinancialSummary> = dataRepository.summary
    val operations: StateFlow<List<OperationRecord>> = dataRepository.operations
    val clients: StateFlow<List<ClientCredit>> = dataRepository.clients
    val stressParams: StateFlow<StressParameters> = dataRepository.stressParams
    val projection: StateFlow<List<ProjectionDay>> = dataRepository.projection

    private val _currentTab = MutableStateFlow(NavTab.DASHBOARD)
    val currentTab: StateFlow<NavTab> = _currentTab.asStateFlow()

    fun selectTab(tab: NavTab) {
        _currentTab.value = tab
    }

    fun updateStress(delayDays: Int, costDelta: Double, volumeDeltaPercent: Int) {
        dataRepository.updateStress(delayDays, costDelta, volumeDeltaPercent)
    }

    fun addOperation(
        liters: Int,
        sellPrice: Double,
        buyCost: Double,
        freight: Double,
        collected: Double,
        payments: Double,
        shrinkage: Double
    ) {
        val op = OperationRecord(
            date = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date()),
            litersSold = liters,
            sellPrice = sellPrice,
            buyCost = buyCost,
            freight = freight,
            cashCollected = collected,
            supplierPayments = payments,
            shrinkagePercent = shrinkage
        )
        dataRepository.addOperation(op)
    }

    fun resetData() {
        dataRepository.resetToDefaults()
    }
}
