package com.example.gujaratforms.pdf

import com.example.gujaratforms.data.ApplicantProfile
import com.example.gujaratforms.data.FormFieldSpec
import kotlin.math.pow

object FormLogic {

    private val placeholderRegex = Regex("\\{\\{\\s*([a-zA-Z0-9_]+)\\s*\\}\\}")

    fun renderFlowTemplate(template: String, values: Map<String, String>): String {
        return placeholderRegex.replace(template) { match ->
            val key = match.groupValues[1]
            values[key]?.takeIf { it.isNotBlank() } ?: "____________"
        }
    }

    fun applyProfileBindings(
        fields: List<FormFieldSpec>,
        existingValues: Map<String, String>,
        profile: ApplicantProfile
    ): Map<String, String> {
        val result = existingValues.toMutableMap()
        val profileMap = mapOf(
            "applicant.full_name" to profile.fullName,
            "applicant.father_name" to profile.fatherName,
            "applicant.dob" to profile.dob,
            "applicant.mobile" to profile.mobile,
            "applicant.address" to profile.address,
            "applicant.village" to profile.village,
            "applicant.taluka" to profile.taluka,
            "applicant.district" to profile.district,
            "applicant.pin_code" to profile.pinCode,
            "applicant.photo_uri" to profile.photoPath,
            "applicant.signature_uri" to profile.signaturePath
        )
        for (field in fields) {
            val boundValue = profileMap[field.profileBinding].orEmpty()
            if (boundValue.isNotBlank()) {
                result[field.fieldKey] = boundValue
            }
        }
        return result
    }
}

object AreaConverter {
    // Base unit: Square Meter (m^2)
    // Standard Gujarat / Revenue approximations:
    // 1 Guntha = 101.1714 m^2 (1089 sq ft)
    // 1 Acre = 4046.8564 m^2 (40 Guntha)
    // 1 Hectare = 10000.0 m^2
    // 1 Vigha (Standard 16 Guntha Gujarat revenue) = 1618.7425 m^2
    enum class Unit(val labelEn: String, val labelGu: String, val toSqMeters: Double) {
        SQ_FEET("Sq. Feet", "ચોરસ ફૂટ", 0.09290304),
        SQ_METER("Sq. Meter", "ચોરસ મીટર", 1.0),
        GUNTHA("Guntha", "ગુંઠા", 101.17141056),
        VIGHA("Vigha (16 Guntha)", "વીઘા (૧૬ ગુંઠા)", 1618.74256896),
        ACRE("Acre", "એકર", 4046.8564224),
        HECTARE("Hectare", "હેક્ટર", 10000.0)
    }

    fun convertAll(value: Double, from: Unit, vighaGuntha: Int = 16): Map<Unit, Double> {
        val vighaSqM = Unit.GUNTHA.toSqMeters * vighaGuntha.coerceIn(16, 24)
        fun unitSqM(u: Unit): Double = if (u == Unit.VIGHA) vighaSqM else u.toSqMeters
        val sqMeters = value * unitSqM(from)
        return Unit.entries.associateWith { sqMeters / unitSqM(it) }
    }
}

object StampDutyCalculator {
    data class StampEstimate(
        val stampDuty: Double,
        val registrationFee: Double,
        val totalPayable: Double
    )

    fun estimatePropertyDuty(
        marketValue: Double,
        isFemaleSoleOwner: Boolean,
        dutyRatePct: Double = 4.9,
        regFeePct: Double = 1.0
    ): StampEstimate {
        val duty = marketValue * (dutyRatePct / 100.0)
        // Standard Gujarat registration fee waiver heuristic for female sole owner preview
        val regFee = if (isFemaleSoleOwner) 0.0 else marketValue * (regFeePct / 100.0)
        return StampEstimate(duty, regFee, duty + regFee)
    }

    fun estimateMortgageDuty(loanAmount: Double, ratePct: Double = 0.25): Double {
        if (loanAmount <= 0.0) return 0.0
        return (loanAmount * (ratePct / 100.0)).coerceAtLeast(100.0)
    }

    fun estimateOpenLandDuty(
        marketValue: Double,
        isAgriLand: Boolean,
        isFemaleSoleOwner: Boolean
    ): StampEstimate {
        val dutyPct = 4.9
        val regPct = if (isAgriLand && isFemaleSoleOwner) 0.0 else if (isFemaleSoleOwner) 0.0 else 1.0
        return estimatePropertyDuty(marketValue, isFemaleSoleOwner, dutyPct, regPct)
    }
}

object CashDenominationCalculator {
    val denominations = listOf(500, 200, 100, 50, 20, 10, 5, 2, 1)

    fun calculateTotal(counts: Map<Int, Int>): Long {
        return counts.entries.sumOf { (denom, count) ->
            denom.toLong() * count.coerceAtLeast(0).toLong()
        }
    }

    fun totalPieces(counts: Map<Int, Int>): Long {
        return counts.values.sumOf { it.coerceAtLeast(0).toLong() }
    }

    fun amountToWordsEn(amount: Long): String {
        if (amount <= 0L) return "Zero Rupees"
        val ones = arrayOf(
            "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
            "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
            "Seventeen", "Eighteen", "Nineteen"
        )
        val tens = arrayOf("", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety")
        fun twoDigits(n: Int): String = when {
            n == 0 -> ""
            n < 20 -> ones[n]
            else -> tens[n / 10] + if (n % 10 != 0) " ${ones[n % 10]}" else ""
        }
        fun threeDigits(n: Int): String {
            val h = n / 100
            val rem = n % 100
            return buildString {
                if (h > 0) append("${ones[h]} Hundred")
                if (h > 0 && rem > 0) append(" ")
                if (rem > 0) append(twoDigits(rem))
            }
        }
        val parts = mutableListOf<String>()
        var rem = amount
        val crores = (rem / 10_000_000L).toInt(); rem %= 10_000_000L
        val lakhs = (rem / 100_000L).toInt(); rem %= 100_000L
        val thousands = (rem / 1_000L).toInt(); rem %= 1_000L
        val rest = rem.toInt()
        if (crores > 0) parts += "${threeDigits(crores)} Crore"
        if (lakhs > 0) parts += "${twoDigits(lakhs)} Lakh"
        if (thousands > 0) parts += "${twoDigits(thousands)} Thousand"
        if (rest > 0) parts += threeDigits(rest)
        return parts.joinToString(" ") + " Rupees"
    }
}

object FinanceCalculators {
    data class AgeResult(
        val years: Int,
        val months: Int,
        val days: Int,
        val totalDays: Long,
        val daysToNextBirthday: Int
    )

    fun calculateEmi(principal: Double, annualRatePct: Double, tenureMonths: Int): Double {
        if (principal <= 0 || tenureMonths <= 0) return 0.0
        if (annualRatePct <= 0.0) return principal / tenureMonths
        val r = annualRatePct / 12.0 / 100.0
        val factor = (1.0 + r).pow(tenureMonths)
        return (principal * r * factor) / (factor - 1.0)
    }

    fun calculateSipFutureValue(monthlyAmount: Double, annualRatePct: Double, years: Int): Double {
        val months = years * 12
        if (monthlyAmount <= 0 || months <= 0) return 0.0
        if (annualRatePct <= 0.0) return monthlyAmount * months
        val r = annualRatePct / 12.0 / 100.0
        return monthlyAmount * (((1.0 + r).pow(months) - 1.0) / r) * (1.0 + r)
    }

    fun calculateBmi(weightKg: Double, heightCm: Double): Double {
        if (weightKg <= 0 || heightCm <= 0) return 0.0
        val hM = heightCm / 100.0
        return weightKg / (hM * hM)
    }

    fun bmiCategory(bmi: Double): String = when {
        bmi <= 0.0 -> "-"
        bmi < 18.5 -> "Underweight"
        bmi < 25.0 -> "Normal"
        bmi < 30.0 -> "Overweight"
        else -> "Obese"
    }

    private fun isLeapYear(y: Int): Boolean = (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0)

    private fun daysInMonth(month: Int, year: Int): Int = when (month) {
        1, 3, 5, 7, 8, 10, 12 -> 31
        4, 6, 9, 11 -> 30
        2 -> if (isLeapYear(year)) 29 else 28
        else -> 30
    }

    private fun toEpochDay(day: Int, month: Int, year: Int): Long {
        var total = 0L
        for (y in 1900 until year) {
            total += if (isLeapYear(y)) 366L else 365L
        }
        for (m in 1 until month) {
            total += daysInMonth(m, year)
        }
        return total + day
    }

    private fun parseDate(text: String): Triple<Int, Int, Int>? {
        val parts = text.trim().split("/", "-", ".")
        if (parts.size != 3) return null
        val d = parts[0].toIntOrNull() ?: return null
        val m = parts[1].toIntOrNull() ?: return null
        val y = parts[2].toIntOrNull() ?: return null
        if (y !in 1900..2150 || m !in 1..12) return null
        val maxD = daysInMonth(m, y)
        if (d !in 1..maxD) return null
        return Triple(d, m, y)
    }

    fun calculateAge(dobDdMmYyyy: String, asOfDdMmYyyy: String): AgeResult? {
        val (d1, m1, y1) = parseDate(dobDdMmYyyy) ?: return null
        val (d2, m2, y2) = parseDate(asOfDdMmYyyy) ?: return null
        val startDay = toEpochDay(d1, m1, y1)
        val endDay = toEpochDay(d2, m2, y2)
        if (endDay < startDay) return null

        var years = y2 - y1
        var months = m2 - m1
        var days = d2 - d1
        if (days < 0) {
            months -= 1
            val prevMonth = if (m2 == 1) 12 else m2 - 1
            val prevYear = if (m2 == 1) y2 - 1 else y2
            days += daysInMonth(prevMonth, prevYear)
        }
        if (months < 0) {
            years -= 1
            months += 12
        }

        var nextY = y2
        var nextD = d1.coerceAtMost(daysInMonth(m1, nextY))
        if (toEpochDay(nextD, m1, nextY) < endDay) {
            nextY += 1
            nextD = d1.coerceAtMost(daysInMonth(m1, nextY))
        }
        val daysToNext = (toEpochDay(nextD, m1, nextY) - endDay).toInt()
        return AgeResult(years, months, days, endDay - startDay, daysToNext)
    }
}
