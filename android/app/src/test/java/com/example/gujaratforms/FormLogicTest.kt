package com.example.gujaratforms

import com.example.gujaratforms.data.ApplicantProfile
import com.example.gujaratforms.data.AuthHelper
import com.example.gujaratforms.data.FieldPlacement
import com.example.gujaratforms.data.FormFieldSpec
import com.example.gujaratforms.pdf.*
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class FormLogicTest {

    @Test
    fun renderFlowTemplateSubstitutesPlaceholdersAndBlanks() {
        val tpl = "Name: {{full_name}}, City: {{village_city}}, Missing: {{other}}"
        val out = FormLogic.renderFlowTemplate(
            tpl,
            mapOf("full_name" to "પટેલ રમેશભાઈ", "village_city" to "Anand")
        )
        assertEquals("Name: પટેલ રમેશભાઈ, City: Anand, Missing: ____________", out)
    }

    @Test
    fun applyProfileBindingsPopulatesMatchingFields() {
        val fields = listOf(
            FormFieldSpec(
                id = 1, sectionId = "a", sectionTitleEn = "A", sectionTitleGu = "અ",
                fieldKey = "full_name", labelEn = "Name", labelGu = "નામ",
                placeholderEn = "", placeholderGu = "", fieldType = "text",
                isRequired = true, optionsJson = "[]",
                profileBinding = "applicant.full_name", validationRegex = "",
                placement = FieldPlacement(), sortOrder = 0
            )
        )
        val profile = ApplicantProfile(fullName = "Patel Ramesh")
        val merged = FormLogic.applyProfileBindings(fields, emptyMap(), profile)
        assertEquals("Patel Ramesh", merged["full_name"])
    }

    @Test
    fun areaConverterComputesVighaAndAcreConsistently() {
        val res = AreaConverter.convertAll(1.0, AreaConverter.Unit.ACRE)
        assertEquals(40.0, res[AreaConverter.Unit.GUNTHA]!!, 0.01)
        assertEquals(2.5, res[AreaConverter.Unit.VIGHA]!!, 0.01)
    }

    @Test
    fun cashDenominationAndFinanceCalculatorsWork() {
        val total = CashDenominationCalculator.calculateTotal(mapOf(500 to 2, 100 to 3, 10 to 5))
        assertEquals(1350L, total)
        assertEquals("One Thousand Three Hundred Fifty Rupees", CashDenominationCalculator.amountToWordsEn(total))
        assertTrue(FinanceCalculators.calculateEmi(100000.0, 12.0, 12) > 8800.0)
        assertEquals(25.0, FinanceCalculators.calculateBmi(75.0, 173.2), 0.1)
        val age = FinanceCalculators.calculateAge("15/08/1995", "04/12/2026")!!
        assertEquals(31, age.years)
        assertEquals(3, age.months)
        assertEquals(19, age.days)
    }

    @Test
    fun authHelperValidatesMobileAndHashesPasswordSafely() {
        assertEquals("9876543210", AuthHelper.normalizeIndianMobile("+91 98765 43210"))
        assertEquals("9876543210", AuthHelper.normalizeIndianMobile("09876543210"))
        assertNull(AuthHelper.normalizeIndianMobile("1234567890"))
        assertNull(AuthHelper.normalizeIndianMobile("98765"))

        val (salt, hash) = AuthHelper.hashPassword("mySecret99")
        assertTrue(AuthHelper.verifyPassword("mySecret99", salt, hash))
        assertFalse(AuthHelper.verifyPassword("wrongPassword", salt, hash))
    }
}
