package com.example.gujaratforms.data

import androidx.compose.runtime.Immutable

enum class AppLanguage(val code: String, val displayName: String) {
    EN("en", "English"),
    GU("gu", "ગુજરાતી");

    companion object {
        fun fromCode(code: String): AppLanguage =
            if (code == "gu") GU else EN
    }
}

fun bi(en: String, gu: String, lang: AppLanguage): String =
    if (lang == AppLanguage.GU && gu.isNotBlank()) gu else en.ifBlank { gu }

@Immutable
data class Category(
    val id: Int,
    val slug: String,
    val nameEn: String,
    val nameGu: String,
    val iconName: String,
    val sortOrder: Int
)

@Immutable
data class FormFileMeta(
    val fileName: String,
    val mimeType: String,
    val fileSizeBytes: Int,
    val sha256Hash: String,
    val pageCount: Int,
    val downloadUrl: String
)

@Immutable
data class FieldPlacement(
    val page: Int = 0,
    val xPct: Float = 0.30f,
    val yPct: Float = 0.20f,
    val wPct: Float = 0.60f,
    val hPct: Float = 0.032f,
    val fontSizePt: Float = 11f,
    val align: String = "left",
    val extraPlacements: List<FieldPlacement> = emptyList()
)

@Immutable
data class FormFieldSpec(
    val id: Int,
    val sectionId: String,
    val sectionTitleEn: String,
    val sectionTitleGu: String,
    val fieldKey: String,
    val labelEn: String,
    val labelGu: String,
    val placeholderEn: String,
    val placeholderGu: String,
    val fieldType: String,
    val isRequired: Boolean,
    val optionsJson: String,
    val profileBinding: String,
    val validationRegex: String,
    val placement: FieldPlacement,
    val sortOrder: Int
)

@Immutable
data class FormSummary(
    val id: Int,
    val slug: String,
    val categoryId: Int,
    val titleEn: String,
    val titleGu: String,
    val summaryEn: String,
    val summaryGu: String,
    val departmentEn: String,
    val departmentGu: String,
    val badge: String,
    val searchAliases: String,
    val downloadCount: Int,
    val isOfficialPdf: Boolean
)

@Immutable
data class FormItem(
    val id: Int,
    val slug: String,
    val categoryId: Int,
    val titleEn: String,
    val titleGu: String,
    val summaryEn: String,
    val summaryGu: String,
    val departmentEn: String,
    val departmentGu: String,
    val requiredDocsEn: List<String>,
    val requiredDocsGu: List<String>,
    val instructionsEn: String,
    val instructionsGu: String,
    val officialPortalUrl: String,
    val submissionType: String,
    val renderMode: String,
    val badge: String,
    val language: String,
    val searchAliases: String,
    val flowTemplateEn: String,
    val flowTemplateGu: String,
    val isFillable: Boolean,
    val version: Int,
    val downloadCount: Int,
    val viewCount: Int,
    val file: FormFileMeta?,
    val fields: List<FormFieldSpec>,
    val updatedAt: String
)

@Immutable
data class ToolSpec(
    val id: Int,
    val slug: String,
    val titleEn: String,
    val titleGu: String,
    val descriptionEn: String,
    val descriptionGu: String,
    val categoryTag: String,
    val badge: String,
    val executionMode: String,
    val sortOrder: Int
)

@Immutable
data class ApplicantProfile(
    val id: Long = 0L,
    val profileName: String = "Primary Profile",
    val fullName: String = "",
    val fatherName: String = "",
    val dob: String = "",
    val mobile: String = "",
    val address: String = "",
    val village: String = "",
    val taluka: String = "",
    val district: String = "",
    val pinCode: String = "",
    val photoPath: String = "",
    val signaturePath: String = ""
)

data class FormDraft(
    val id: Long = 0L,
    val formId: Int,
    val formTitleEn: String,
    val formTitleGu: String,
    val values: Map<String, String>,
    val generatedPdfPath: String = "",
    val status: String = "in_progress",
    val updatedAt: Long = System.currentTimeMillis()
)

data class CatalogStats(
    val availableForms: Int = 0,
    val totalDownloads: Int = 0,
    val availableTools: Int = 18
)
