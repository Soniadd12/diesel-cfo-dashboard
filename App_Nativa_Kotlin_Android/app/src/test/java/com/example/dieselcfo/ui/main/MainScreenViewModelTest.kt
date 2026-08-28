package com.example.dieselcfo.ui.main

import com.example.dieselcfo.data.DataRepository
import junit.framework.TestCase.assertEquals
import junit.framework.TestCase.assertTrue
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import org.junit.Test

class MainScreenViewModelTest {

  @Test
  fun testInitialSummaryValues() = runTest {
    val repository = DataRepository()
    val viewModel = MainScreenViewModel(repository)
    val summary = viewModel.summary.first()

    assertEquals(1850000.0, summary.bankBalance)
    assertTrue(summary.unitMargin > 1.50)
    assertTrue(summary.runwayDays > 20)
  }

  @Test
  fun testStressUpdate() = runTest {
    val repository = DataRepository()
    val viewModel = MainScreenViewModel(repository)

    viewModel.updateStress(delayDays = 5, costDelta = 0.50, volumeDeltaPercent = -10)
    val stress = viewModel.stressParams.first()

    assertEquals(5, stress.delayDays)
    assertEquals(0.50, stress.costDelta)
    assertEquals(-10, stress.volumeDeltaPercent)
  }
}
