package com.example.dieselcfo.ui.main

import com.example.dieselcfo.data.DataRepository
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class MainScreenViewModelTest {

  @Test
  fun testInitialSummaryValues() = runTest {
    val repository = DataRepository()
    val viewModel = MainScreenViewModel(repository)
    val summary = viewModel.summary.first()

    assertEquals(1850000.0, summary.bankBalance, 0.001)
    assertTrue("El margen sintético inicial debe ser mayor a 1.50", summary.unitMargin > 1.50)
    assertTrue("Los días de runway iniciales deben ser mayores a 20", summary.runwayDays > 20)
  }

  @Test
  fun testStressUpdate() = runTest {
    val repository = DataRepository()
    val viewModel = MainScreenViewModel(repository)

    viewModel.updateStress(delayDays = 5, costDelta = 0.50, volumeDeltaPercent = -10)
    val stress = viewModel.stressParams.first()

    assertEquals(5, stress.delayDays)
    assertEquals(0.50, stress.costDelta, 0.001)
    assertEquals(-10, stress.volumeDeltaPercent)
  }
}
