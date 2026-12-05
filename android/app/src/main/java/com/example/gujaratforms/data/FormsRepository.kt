package com.example.gujaratforms.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.util.UUID

data class StartupBootBundle(
    val categories: List<Category>,
    val homeForms: List<FormSummary>,
    val totalFormsCount: Int,
    val toolsCount: Int,
    val officialPdfCount: Int,
    val bookmarkedIds: Set<Int>
)

data class LibraryBundle(
    val profiles: List<ApplicantProfile>,
    val drafts: List<FormDraft>,
    val pdfFiles: List<File>,
    val bookmarkedForms: List<FormSummary>
)

class FormsRepository(
    private val context: Context,
    private val db: LocalDbHelper,
    private val api: ApiClient,
    private val settingsStore: SettingsStore
) {
    companion object {
        // Bump whenever bundled seed_catalog.json or DB summary columns change
        private const val CATALOG_SEED_VERSION = 12
        private const val EXPECTED_FORM_COUNT = 28
        private const val EXPECTED_TOOL_COUNT = 15
    }

    private val seedPrefs by lazy {
        context.getSharedPreferences("gf_seed_meta", Context.MODE_PRIVATE)
    }

    suspend fun ensureSeeded() = withContext(Dispatchers.IO) {
        val currentVersion = seedPrefs.getInt("seed_version", 0)
        val formCountMatches = db.getFormCount() == EXPECTED_FORM_COUNT
        val toolCountMatches = db.getToolCount() == EXPECTED_TOOL_COUNT
        if (currentVersion == CATALOG_SEED_VERSION && formCountMatches && toolCountMatches) {
            return@withContext
        }

        val raw = context.assets.open("seed_catalog.json").bufferedReader().use { it.readText() }
        val root = JSONObject(raw)
        db.seedRawCatalogJson(
            catsArr = root.getJSONArray("categories"),
            formsArr = root.getJSONArray("forms"),
            toolsArr = root.getJSONArray("tools")
        )
        seedPrefs.edit().putInt("seed_version", CATALOG_SEED_VERSION).apply()
    }

    suspend fun loadStartupBundle(): StartupBootBundle = withContext(Dispatchers.IO) {
        StartupBootBundle(
            categories = db.getCategories(),
            homeForms = db.getHomeFormSummaries(limit = 36),
            totalFormsCount = db.getFormCount(),
            toolsCount = db.getToolCount(),
            officialPdfCount = db.getOfficialPdfCount(),
            bookmarkedIds = db.getBookmarkedIds()
        )
    }

    suspend fun loadAllFormSummaries(): List<FormSummary> = withContext(Dispatchers.IO) {
        db.getAllFormSummaries()
    }

    suspend fun loadTools(): List<ToolSpec> = withContext(Dispatchers.IO) {
        db.getTools()
    }

    suspend fun loadLibraryBundle(): LibraryBundle = withContext(Dispatchers.IO) {
        LibraryBundle(
            profiles = db.getProfiles(),
            drafts = db.getDrafts(),
            pdfFiles = listCachedAndGeneratedPdfs(),
            bookmarkedForms = db.getBookmarkedFormSummaries()
        )
    }

    suspend fun loadFormById(id: Int): FormItem? = withContext(Dispatchers.IO) {
        db.getFormById(id)
    }

    suspend fun registerAccount(
        baseUrl: String,
        fullName: String,
        mobileRaw: String,
        password: String
    ): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val mobile = AuthHelper.normalizeIndianMobile(mobileRaw)
                ?: error("Enter a valid 10-digit mobile number")
            if (password.length < 6) {
                error("Password must be at least 6 characters")
            }
            val cleanName = fullName.trim().ifBlank { "User ${mobile.takeLast(4)}" }

            val isRealRemote = baseUrl.startsWith("https://") ||
                (baseUrl.startsWith("http://") && !baseUrl.contains("10.0.2.2") && !baseUrl.contains("localhost"))

            var token = "demo_${UUID.randomUUID()}"
            var finalName = cleanName
            if (isRealRemote) {
                val remoteRes = runCatching { api.registerUser(baseUrl, cleanName, mobile, password) }
                if (remoteRes.isSuccess) {
                    val obj = remoteRes.getOrThrow()
                    token = obj.optString("token", token)
                    finalName = obj.optJSONObject("user")?.optString("full_name", cleanName) ?: cleanName
                } else {
                    val msg = remoteRes.exceptionOrNull()?.message.orEmpty()
                    if (msg.contains("already registered", ignoreCase = true) || msg.contains("HTTP 4")) {
                        error(msg)
                    }
                }
            }

            val (salt, hash) = AuthHelper.hashPassword(password)
            val created = db.registerLocalUser(mobile, finalName, hash, salt)
            if (!created) {
                error("This mobile number is already registered. Please login.")
            }
            settingsStore.setAuthSession(token, mobile, finalName)
        }
    }

    suspend fun loginAccount(
        baseUrl: String,
        mobileRaw: String,
        password: String
    ): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val mobile = AuthHelper.normalizeIndianMobile(mobileRaw)
                ?: error("Enter a valid 10-digit mobile number")
            if (password.isEmpty()) {
                error("Enter your password")
            }

            val isRealRemote = baseUrl.startsWith("https://") ||
                (baseUrl.startsWith("http://") && !baseUrl.contains("10.0.2.2") && !baseUrl.contains("localhost"))

            var token = "demo_${UUID.randomUUID()}"
            var finalName = db.authenticateLocalUser(mobile, password)

            if (finalName == null && isRealRemote) {
                val remoteRes = runCatching { api.loginUser(baseUrl, mobile, password) }
                if (remoteRes.isSuccess) {
                    val obj = remoteRes.getOrThrow()
                    token = obj.optString("token", token)
                    finalName = obj.optJSONObject("user")?.optString("full_name", "User ${mobile.takeLast(4)}")
                        ?: "User ${mobile.takeLast(4)}"
                    val (salt, hash) = AuthHelper.hashPassword(password)
                    db.registerLocalUser(mobile, finalName, hash, salt)
                }
            }

            val verifiedName = finalName ?: error("Invalid mobile number or password")
            settingsStore.setAuthSession(token, mobile, verifiedName)
        }
    }

    suspend fun syncFromBackend(baseUrl: String): Result<Int> = withContext(Dispatchers.IO) {
        runCatching {
            val boot = api.fetchBootstrap(baseUrl)
            val sync = api.fetchSync(baseUrl)
            val catsArr = sync.getJSONArray("categories")
            val cats = (0 until catsArr.length()).map { LocalDbHelper.jsonToCategory(catsArr.getJSONObject(it)) }
            val formsArr = sync.getJSONArray("forms")
            val forms = (0 until formsArr.length()).map { LocalDbHelper.jsonToForm(formsArr.getJSONObject(it)) }
            val toolsArr = boot.getJSONArray("tools")
            val tools = (0 until toolsArr.length()).map { LocalDbHelper.jsonToTool(toolsArr.getJSONObject(it)) }
            db.upsertCatalog(cats, forms, tools)
            settingsStore.setLastSyncAt(sync.optString("server_time", ""))
            forms.size
        }
    }

    fun getCachedBlankPdf(form: FormItem): File {
        val dir = File(context.filesDir, "forms_cache")
        dir.mkdirs()
        val cached = File(dir, "${form.slug}.pdf")
        if (!cached.exists()) {
            val bundledName = form.file?.fileName.orEmpty()
            if (bundledName.isNotBlank()) {
                runCatching {
                    context.assets.open("official_pdfs/$bundledName").use { inp ->
                        cached.outputStream().use { out -> inp.copyTo(out) }
                    }
                }
            }
        }
        return cached
    }

    suspend fun downloadBlankPdfIfPossible(baseUrl: String, form: FormItem): File? = withContext(Dispatchers.IO) {
        val target = getCachedBlankPdf(form)
        if (target.exists() && form.file?.fileName?.startsWith("official_") == true) {
            return@withContext target
        }
        val ok = runCatching {
            api.downloadPdf(baseUrl, form.id, target, form.file?.sha256Hash)
            api.postEvent(baseUrl, form.id, "download")
            true
        }.getOrDefault(false)
        if (ok && target.exists()) target else if (target.exists()) target else null
    }

    fun listCachedAndGeneratedPdfs(): List<File> {
        val out = mutableListOf<File>()
        listOf("generated_pdfs", "forms_cache", "tool_outputs").forEach { sub ->
            val dir = File(context.filesDir, sub)
            dir.listFiles()?.filter { it.isFile && it.extension.lowercase() == "pdf" }?.let { out.addAll(it) }
        }
        return out.sortedByDescending { it.lastModified() }
    }

    fun clearPdfCache(): Int {
        var deleted = 0
        val dir = File(context.filesDir, "forms_cache")
        dir.listFiles()?.forEach {
            if (it.delete()) deleted++
        }
        return deleted
    }
}
