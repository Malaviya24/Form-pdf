package com.example.gujaratforms.data

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import org.json.JSONArray
import org.json.JSONObject

class LocalDbHelper(context: Context) : SQLiteOpenHelper(context, "gujarat_forms_local.db", null, 3) {

    override fun onCreate(db: SQLiteDatabase) {
        createCatalogTables(db)
        createAuthUsersTable(db)
        db.execSQL(
            """
            CREATE TABLE applicant_profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                profile_name TEXT NOT NULL,
                full_name TEXT NOT NULL DEFAULT '',
                father_name TEXT NOT NULL DEFAULT '',
                dob TEXT NOT NULL DEFAULT '',
                mobile TEXT NOT NULL DEFAULT '',
                address TEXT NOT NULL DEFAULT '',
                village TEXT NOT NULL DEFAULT '',
                taluka TEXT NOT NULL DEFAULT '',
                district TEXT NOT NULL DEFAULT '',
                pin_code TEXT NOT NULL DEFAULT '',
                photo_path TEXT NOT NULL DEFAULT '',
                signature_path TEXT NOT NULL DEFAULT ''
            )
            """.trimIndent()
        )
        db.execSQL(
            """
            CREATE TABLE form_drafts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                form_id INTEGER NOT NULL,
                form_title_en TEXT NOT NULL,
                form_title_gu TEXT NOT NULL,
                values_json TEXT NOT NULL DEFAULT '{}',
                generated_pdf_path TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'in_progress',
                updated_at INTEGER NOT NULL
            )
            """.trimIndent()
        )
        db.execSQL(
            """
            CREATE TABLE bookmarks (
                form_id INTEGER PRIMARY KEY,
                created_at INTEGER NOT NULL
            )
            """.trimIndent()
        )
    }

    private fun createCatalogTables(db: SQLiteDatabase) {
        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS categories (
                id INTEGER PRIMARY KEY,
                slug TEXT UNIQUE NOT NULL,
                name_en TEXT NOT NULL,
                name_gu TEXT NOT NULL,
                icon_name TEXT NOT NULL,
                sort_order INTEGER NOT NULL
            )
            """.trimIndent()
        )
        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS forms (
                id INTEGER PRIMARY KEY,
                slug TEXT UNIQUE NOT NULL,
                category_id INTEGER NOT NULL,
                title_en TEXT NOT NULL DEFAULT '',
                title_gu TEXT NOT NULL DEFAULT '',
                summary_en TEXT NOT NULL DEFAULT '',
                summary_gu TEXT NOT NULL DEFAULT '',
                department_en TEXT NOT NULL DEFAULT '',
                department_gu TEXT NOT NULL DEFAULT '',
                search_aliases TEXT NOT NULL DEFAULT '',
                is_official_pdf INTEGER NOT NULL DEFAULT 0,
                payload_json TEXT NOT NULL,
                download_count INTEGER NOT NULL DEFAULT 0,
                badge TEXT NOT NULL DEFAULT 'none',
                updated_at TEXT NOT NULL DEFAULT ''
            )
            """.trimIndent()
        )
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_forms_cat ON forms(category_id)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_forms_dl ON forms(download_count DESC, id ASC)")
        db.execSQL(
            """
            CREATE VIRTUAL TABLE IF NOT EXISTS forms_fts USING fts4(
                form_id,
                title_en,
                title_gu,
                summary_en,
                summary_gu,
                search_aliases,
                department_en,
                department_gu
            )
            """.trimIndent()
        )
        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS tools (
                id INTEGER PRIMARY KEY,
                slug TEXT UNIQUE NOT NULL,
                payload_json TEXT NOT NULL,
                sort_order INTEGER NOT NULL
            )
            """.trimIndent()
        )
    }

    private fun createAuthUsersTable(db: SQLiteDatabase) {
        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS auth_users (
                mobile TEXT PRIMARY KEY,
                full_name TEXT NOT NULL DEFAULT '',
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                created_at INTEGER NOT NULL
            )
            """.trimIndent()
        )
    }

    override fun onConfigure(db: SQLiteDatabase) {
        super.onConfigure(db)
        db.enableWriteAheadLogging()
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        if (oldVersion < 2) {
            // Preserve applicant_profiles, form_drafts, bookmarks; rebuild catalog tables with indexed summary columns
            db.execSQL("DROP TABLE IF EXISTS categories")
            db.execSQL("DROP TABLE IF EXISTS forms")
            db.execSQL("DROP TABLE IF EXISTS forms_fts")
            db.execSQL("DROP TABLE IF EXISTS tools")
            createCatalogTables(db)
        }
        if (oldVersion < 3) {
            createAuthUsersTable(db)
        }
    }

    fun getOfficialPdfCount(): Int {
        readableDatabase.rawQuery("SELECT COUNT(*) FROM forms WHERE is_official_pdf = 1", null).use { c ->
            return if (c.moveToFirst()) c.getInt(0) else 0
        }
    }

    fun registerLocalUser(mobile: String, fullName: String, passwordHash: String, salt: String): Boolean {
        readableDatabase.rawQuery("SELECT 1 FROM auth_users WHERE mobile = ?", arrayOf(mobile)).use { c ->
            if (c.moveToFirst()) return false
        }
        val cv = ContentValues().apply {
            put("mobile", mobile)
            put("full_name", fullName)
            put("password_hash", passwordHash)
            put("salt", salt)
            put("created_at", System.currentTimeMillis())
        }
        writableDatabase.insert("auth_users", null, cv)
        return true
    }

    fun authenticateLocalUser(mobile: String, password: String): String? {
        readableDatabase.rawQuery(
            "SELECT full_name, password_hash, salt FROM auth_users WHERE mobile = ?",
            arrayOf(mobile)
        ).use { c ->
            if (!c.moveToFirst()) return null
            val fullName = c.getString(0)
            val hash = c.getString(1)
            val salt = c.getString(2)
            return if (AuthHelper.verifyPassword(password, salt, hash)) fullName else null
        }
    }

    fun getFormCount(): Int {
        readableDatabase.rawQuery("SELECT COUNT(*) FROM forms", null).use { c ->
            return if (c.moveToFirst()) c.getInt(0) else 0
        }
    }

    fun getToolCount(): Int {
        readableDatabase.rawQuery("SELECT COUNT(*) FROM tools", null).use { c ->
            return if (c.moveToFirst()) c.getInt(0) else 0
        }
    }

    fun hasCatalog(): Boolean = getFormCount() > 0

    fun seedRawCatalogJson(catsArr: JSONArray, formsArr: JSONArray, toolsArr: JSONArray) {
        val db = writableDatabase
        db.beginTransaction()
        try {
            db.delete("categories", null, null)
            for (i in 0 until catsArr.length()) {
                val c = catsArr.getJSONObject(i)
                val cv = ContentValues().apply {
                    put("id", c.getInt("id"))
                    put("slug", c.getString("slug"))
                    put("name_en", c.getString("name_en"))
                    put("name_gu", c.getString("name_gu"))
                    put("icon_name", c.optString("icon_name", "description"))
                    put("sort_order", c.optInt("sort_order", 0))
                }
                db.insertWithOnConflict("categories", null, cv, SQLiteDatabase.CONFLICT_REPLACE)
            }

            db.delete("forms", null, null)
            db.delete("forms_fts", null, null)
            for (i in 0 until formsArr.length()) {
                val f = formsArr.getJSONObject(i)
                val id = f.getInt("id")
                val titleEn = f.getString("title_en")
                val titleGu = f.optString("title_gu", titleEn)
                val summaryEn = f.optString("summary_en", "")
                val summaryGu = f.optString("summary_gu", "")
                val deptEn = f.optString("department_en", "")
                val deptGu = f.optString("department_gu", "")
                val aliases = f.optString("search_aliases", "")
                val isOfficial = if (f.optJSONObject("file")?.optString("file_name", "")?.startsWith("official_") == true) 1 else 0

                val cv = ContentValues().apply {
                    put("id", id)
                    put("slug", f.getString("slug"))
                    put("category_id", f.getInt("category_id"))
                    put("title_en", titleEn)
                    put("title_gu", titleGu)
                    put("summary_en", summaryEn)
                    put("summary_gu", summaryGu)
                    put("department_en", deptEn)
                    put("department_gu", deptGu)
                    put("search_aliases", aliases)
                    put("is_official_pdf", isOfficial)
                    put("payload_json", f.toString())
                    put("download_count", f.optInt("download_count", 0))
                    put("badge", f.optString("badge", "none"))
                    put("updated_at", f.optString("updated_at", ""))
                }
                db.insertWithOnConflict("forms", null, cv, SQLiteDatabase.CONFLICT_REPLACE)

                val fts = ContentValues().apply {
                    put("form_id", id.toString())
                    put("title_en", titleEn)
                    put("title_gu", titleGu)
                    put("summary_en", summaryEn)
                    put("summary_gu", summaryGu)
                    put("search_aliases", aliases)
                    put("department_en", deptEn)
                    put("department_gu", deptGu)
                }
                db.insert("forms_fts", null, fts)
            }

            db.delete("tools", null, null)
            for (i in 0 until toolsArr.length()) {
                val t = toolsArr.getJSONObject(i)
                val cv = ContentValues().apply {
                    put("id", t.getInt("id"))
                    put("slug", t.getString("slug"))
                    put("payload_json", t.toString())
                    put("sort_order", t.optInt("sort_order", 0))
                }
                db.insertWithOnConflict("tools", null, cv, SQLiteDatabase.CONFLICT_REPLACE)
            }
            db.setTransactionSuccessful()
        } finally {
            db.endTransaction()
        }
    }

    fun upsertCatalog(categories: List<Category>, forms: List<FormItem>, tools: List<ToolSpec>) {
        val db = writableDatabase
        db.beginTransaction()
        try {
            if (categories.isNotEmpty()) {
                db.delete("categories", null, null)
                for (c in categories) {
                    val cv = ContentValues().apply {
                        put("id", c.id)
                        put("slug", c.slug)
                        put("name_en", c.nameEn)
                        put("name_gu", c.nameGu)
                        put("icon_name", c.iconName)
                        put("sort_order", c.sortOrder)
                    }
                    db.insertWithOnConflict("categories", null, cv, SQLiteDatabase.CONFLICT_REPLACE)
                }
            }
            for (f in forms) {
                val json = formToJson(f).toString()
                val cv = ContentValues().apply {
                    put("id", f.id)
                    put("slug", f.slug)
                    put("category_id", f.categoryId)
                    put("title_en", f.titleEn)
                    put("title_gu", f.titleGu)
                    put("summary_en", f.summaryEn)
                    put("summary_gu", f.summaryGu)
                    put("department_en", f.departmentEn)
                    put("department_gu", f.departmentGu)
                    put("search_aliases", f.searchAliases)
                    put("is_official_pdf", if (f.file?.fileName?.startsWith("official_") == true) 1 else 0)
                    put("payload_json", json)
                    put("download_count", f.downloadCount)
                    put("badge", f.badge)
                    put("updated_at", f.updatedAt)
                }
                db.insertWithOnConflict("forms", null, cv, SQLiteDatabase.CONFLICT_REPLACE)
                db.delete("forms_fts", "form_id = ?", arrayOf(f.id.toString()))
                val fts = ContentValues().apply {
                    put("form_id", f.id.toString())
                    put("title_en", f.titleEn)
                    put("title_gu", f.titleGu)
                    put("summary_en", f.summaryEn)
                    put("summary_gu", f.summaryGu)
                    put("search_aliases", f.searchAliases)
                    put("department_en", f.departmentEn)
                    put("department_gu", f.departmentGu)
                }
                db.insert("forms_fts", null, fts)
            }
            if (tools.isNotEmpty()) {
                db.delete("tools", null, null)
                for (t in tools) {
                    val cv = ContentValues().apply {
                        put("id", t.id)
                        put("slug", t.slug)
                        put("payload_json", toolToJson(t).toString())
                        put("sort_order", t.sortOrder)
                    }
                    db.insertWithOnConflict("tools", null, cv, SQLiteDatabase.CONFLICT_REPLACE)
                }
            }
            db.setTransactionSuccessful()
        } finally {
            db.endTransaction()
        }
    }

    fun getAllFormSummaries(): List<FormSummary> {
        val out = mutableListOf<FormSummary>()
        readableDatabase.rawQuery(
            """
            SELECT id, slug, category_id, title_en, title_gu, summary_en, summary_gu,
                   department_en, department_gu, badge, search_aliases, download_count, is_official_pdf
            FROM forms
            ORDER BY download_count DESC, id ASC
            """.trimIndent(),
            null
        ).use { c ->
            while (c.moveToNext()) {
                out.add(readSummaryRow(c))
            }
        }
        return out
    }

    fun getHomeFormSummaries(limit: Int = 36): List<FormSummary> {
        val out = mutableListOf<FormSummary>()
        readableDatabase.rawQuery(
            """
            SELECT id, slug, category_id, title_en, title_gu, summary_en, summary_gu,
                   department_en, department_gu, badge, search_aliases, download_count, is_official_pdf
            FROM forms
            ORDER BY CASE WHEN badge IN ('trending', 'new', 'updated', 'upcoming') THEN 0 ELSE 1 END,
                     download_count DESC, id ASC
            LIMIT ?
            """.trimIndent(),
            arrayOf(limit.toString())
        ).use { c ->
            while (c.moveToNext()) {
                out.add(readSummaryRow(c))
            }
        }
        return out
    }

    fun getBookmarkedFormSummaries(): List<FormSummary> {
        val out = mutableListOf<FormSummary>()
        readableDatabase.rawQuery(
            """
            SELECT f.id, f.slug, f.category_id, f.title_en, f.title_gu, f.summary_en, f.summary_gu,
                   f.department_en, f.department_gu, f.badge, f.search_aliases, f.download_count, f.is_official_pdf
            FROM forms f
            INNER JOIN bookmarks b ON f.id = b.form_id
            ORDER BY b.created_at DESC
            """.trimIndent(),
            null
        ).use { c ->
            while (c.moveToNext()) {
                out.add(readSummaryRow(c))
            }
        }
        return out
    }

    private fun readSummaryRow(c: android.database.Cursor) = FormSummary(
        id = c.getInt(0),
        slug = c.getString(1),
        categoryId = c.getInt(2),
        titleEn = c.getString(3),
        titleGu = c.getString(4),
        summaryEn = c.getString(5),
        summaryGu = c.getString(6),
        departmentEn = c.getString(7),
        departmentGu = c.getString(8),
        badge = c.getString(9),
        searchAliases = c.getString(10),
        downloadCount = c.getInt(11),
        isOfficialPdf = c.getInt(12) == 1
    )

    fun getCategories(): List<Category> {
        val out = mutableListOf<Category>()
        readableDatabase.rawQuery(
            "SELECT id, slug, name_en, name_gu, icon_name, sort_order FROM categories ORDER BY sort_order, id",
            null
        ).use { c ->
            while (c.moveToNext()) {
                out.add(
                    Category(
                        id = c.getInt(0),
                        slug = c.getString(1),
                        nameEn = c.getString(2),
                        nameGu = c.getString(3),
                        iconName = c.getString(4),
                        sortOrder = c.getInt(5)
                    )
                )
            }
        }
        return out
    }

    fun getAllForms(): List<FormItem> {
        val out = mutableListOf<FormItem>()
        readableDatabase.rawQuery(
            "SELECT payload_json FROM forms ORDER BY download_count DESC, id ASC",
            null
        ).use { c ->
            while (c.moveToNext()) {
                out.add(jsonToForm(JSONObject(c.getString(0))))
            }
        }
        return out
    }

    fun searchForms(query: String): List<FormItem> {
        val trimmed = query.trim()
        if (trimmed.isEmpty()) return getAllForms()
        val ftsToken = trimmed.replace("\"", "").split(Regex("\\s+")).filter { it.isNotBlank() }
            .joinToString(" ") { "$it*" }
        val ids = linkedSetOf<Int>()
        runCatching {
            readableDatabase.rawQuery(
                "SELECT form_id FROM forms_fts WHERE forms_fts MATCH ?",
                arrayOf(ftsToken)
            ).use { c ->
                while (c.moveToNext()) {
                    c.getString(0).toIntOrNull()?.let { ids.add(it) }
                }
            }
        }
        val all = getAllForms()
        if (ids.isNotEmpty()) {
            val ftsMatched = all.filter { it.id in ids }
            if (ftsMatched.isNotEmpty()) return ftsMatched
        }
        val qLower = trimmed.lowercase()
        return all.filter {
            it.titleEn.lowercase().contains(qLower) ||
                it.titleGu.contains(trimmed) ||
                it.summaryEn.lowercase().contains(qLower) ||
                it.summaryGu.contains(trimmed) ||
                it.searchAliases.lowercase().contains(qLower) ||
                it.departmentEn.lowercase().contains(qLower)
        }
    }

    fun getFormById(id: Int): FormItem? {
        readableDatabase.rawQuery("SELECT payload_json FROM forms WHERE id = ?", arrayOf(id.toString())).use { c ->
            if (c.moveToFirst()) return jsonToForm(JSONObject(c.getString(0)))
        }
        return null
    }

    fun getTools(): List<ToolSpec> {
        val out = mutableListOf<ToolSpec>()
        readableDatabase.rawQuery("SELECT payload_json FROM tools ORDER BY sort_order, id", null).use { c ->
            while (c.moveToNext()) {
                out.add(jsonToTool(JSONObject(c.getString(0))))
            }
        }
        return out
    }

    fun getProfiles(): List<ApplicantProfile> {
        val out = mutableListOf<ApplicantProfile>()
        readableDatabase.rawQuery(
            "SELECT id, profile_name, full_name, father_name, dob, mobile, address, village, taluka, district, pin_code, photo_path, signature_path FROM applicant_profiles ORDER BY id DESC",
            null
        ).use { c ->
            while (c.moveToNext()) {
                out.add(
                    ApplicantProfile(
                        id = c.getLong(0),
                        profileName = c.getString(1),
                        fullName = c.getString(2),
                        fatherName = c.getString(3),
                        dob = c.getString(4),
                        mobile = c.getString(5),
                        address = c.getString(6),
                        village = c.getString(7),
                        taluka = c.getString(8),
                        district = c.getString(9),
                        pinCode = c.getString(10),
                        photoPath = c.getString(11),
                        signaturePath = c.getString(12)
                    )
                )
            }
        }
        return out
    }

    fun saveProfile(profile: ApplicantProfile): Long {
        val cv = ContentValues().apply {
            put("profile_name", profile.profileName)
            put("full_name", profile.fullName)
            put("father_name", profile.fatherName)
            put("dob", profile.dob)
            put("mobile", profile.mobile)
            put("address", profile.address)
            put("village", profile.village)
            put("taluka", profile.taluka)
            put("district", profile.district)
            put("pin_code", profile.pinCode)
            put("photo_path", profile.photoPath)
            put("signature_path", profile.signaturePath)
        }
        return if (profile.id > 0L) {
            writableDatabase.update("applicant_profiles", cv, "id = ?", arrayOf(profile.id.toString()))
            profile.id
        } else {
            writableDatabase.insert("applicant_profiles", null, cv)
        }
    }

    fun deleteProfile(id: Long) {
        writableDatabase.delete("applicant_profiles", "id = ?", arrayOf(id.toString()))
    }

    fun getDrafts(): List<FormDraft> {
        val out = mutableListOf<FormDraft>()
        readableDatabase.rawQuery(
            "SELECT id, form_id, form_title_en, form_title_gu, values_json, generated_pdf_path, status, updated_at FROM form_drafts ORDER BY updated_at DESC",
            null
        ).use { c ->
            while (c.moveToNext()) {
                val obj = JSONObject(c.getString(4))
                val map = mutableMapOf<String, String>()
                obj.keys().forEach { k -> map[k] = obj.optString(k, "") }
                out.add(
                    FormDraft(
                        id = c.getLong(0),
                        formId = c.getInt(1),
                        formTitleEn = c.getString(2),
                        formTitleGu = c.getString(3),
                        values = map,
                        generatedPdfPath = c.getString(5),
                        status = c.getString(6),
                        updatedAt = c.getLong(7)
                    )
                )
            }
        }
        return out
    }

    fun getLatestDraftForForm(formId: Int): FormDraft? {
        readableDatabase.rawQuery(
            "SELECT id, form_id, form_title_en, form_title_gu, values_json, generated_pdf_path, status, updated_at FROM form_drafts WHERE form_id = ? ORDER BY updated_at DESC LIMIT 1",
            arrayOf(formId.toString())
        ).use { c ->
            if (c.moveToFirst()) {
                val obj = JSONObject(c.getString(4))
                val map = mutableMapOf<String, String>()
                obj.keys().forEach { k -> map[k] = obj.optString(k, "") }
                return FormDraft(
                    id = c.getLong(0),
                    formId = c.getInt(1),
                    formTitleEn = c.getString(2),
                    formTitleGu = c.getString(3),
                    values = map,
                    generatedPdfPath = c.getString(5),
                    status = c.getString(6),
                    updatedAt = c.getLong(7)
                )
            }
        }
        return null
    }

    fun saveDraft(draft: FormDraft): Long {
        val valuesObj = JSONObject()
        draft.values.forEach { (k, v) -> valuesObj.put(k, v) }
        val cv = ContentValues().apply {
            put("form_id", draft.formId)
            put("form_title_en", draft.formTitleEn)
            put("form_title_gu", draft.formTitleGu)
            put("values_json", valuesObj.toString())
            put("generated_pdf_path", draft.generatedPdfPath)
            put("status", draft.status)
            put("updated_at", System.currentTimeMillis())
        }
        return if (draft.id > 0L) {
            writableDatabase.update("form_drafts", cv, "id = ?", arrayOf(draft.id.toString()))
            draft.id
        } else {
            writableDatabase.insert("form_drafts", null, cv)
        }
    }

    fun deleteDraft(id: Long) {
        writableDatabase.delete("form_drafts", "id = ?", arrayOf(id.toString()))
    }

    fun getBookmarkedIds(): Set<Int> {
        val set = mutableSetOf<Int>()
        readableDatabase.rawQuery("SELECT form_id FROM bookmarks", null).use { c ->
            while (c.moveToNext()) set.add(c.getInt(0))
        }
        return set
    }

    fun toggleBookmark(formId: Int): Boolean {
        val exists = formId in getBookmarkedIds()
        if (exists) {
            writableDatabase.delete("bookmarks", "form_id = ?", arrayOf(formId.toString()))
            return false
        } else {
            val cv = ContentValues().apply {
                put("form_id", formId)
                put("created_at", System.currentTimeMillis())
            }
            writableDatabase.insertWithOnConflict("bookmarks", null, cv, SQLiteDatabase.CONFLICT_REPLACE)
            return true
        }
    }

    companion object {
        fun jsonToCategory(o: JSONObject) = Category(
            id = o.getInt("id"),
            slug = o.getString("slug"),
            nameEn = o.getString("name_en"),
            nameGu = o.getString("name_gu"),
            iconName = o.optString("icon_name", "description"),
            sortOrder = o.optInt("sort_order", 0)
        )

        fun jsonToTool(o: JSONObject) = ToolSpec(
            id = o.getInt("id"),
            slug = o.getString("slug"),
            titleEn = o.getString("title_en"),
            titleGu = o.getString("title_gu"),
            descriptionEn = o.optString("description_en", ""),
            descriptionGu = o.optString("description_gu", ""),
            categoryTag = o.optString("category_tag", "pdf"),
            badge = o.optString("badge", "Free"),
            executionMode = o.optString("execution_mode", "on_device"),
            sortOrder = o.optInt("sort_order", 0)
        )

        fun toolToJson(t: ToolSpec) = JSONObject().apply {
            put("id", t.id)
            put("slug", t.slug)
            put("title_en", t.titleEn)
            put("title_gu", t.titleGu)
            put("description_en", t.descriptionEn)
            put("description_gu", t.descriptionGu)
            put("category_tag", t.categoryTag)
            put("badge", t.badge)
            put("execution_mode", t.executionMode)
            put("sort_order", t.sortOrder)
        }

        fun jsonToForm(o: JSONObject): FormItem {
            val fileObj = o.optJSONObject("file")
            val fileMeta = fileObj?.let {
                FormFileMeta(
                    fileName = it.optString("file_name", ""),
                    mimeType = it.optString("mime_type", "application/pdf"),
                    fileSizeBytes = it.optInt("file_size_bytes", 0),
                    sha256Hash = it.optString("sha256_hash", ""),
                    pageCount = it.optInt("page_count", 1),
                    downloadUrl = it.optString("download_url", "")
                )
            }
            val fieldsArr = o.optJSONArray("fields") ?: JSONArray()
            fun parsePlacement(po: JSONObject, includeExtras: Boolean = true): FieldPlacement {
                val extrasArr = if (includeExtras) po.optJSONArray("extra_placements") else null
                val extras = if (extrasArr != null) {
                    (0 until extrasArr.length()).map { idx ->
                        parsePlacement(extrasArr.getJSONObject(idx), includeExtras = false)
                    }
                } else emptyList()
                return FieldPlacement(
                    page = po.optInt("page", 0),
                    xPct = po.optDouble("x_pct", 0.30).toFloat(),
                    yPct = po.optDouble("y_pct", 0.20).toFloat(),
                    wPct = po.optDouble("w_pct", 0.60).toFloat(),
                    hPct = po.optDouble("h_pct", 0.032).toFloat(),
                    fontSizePt = po.optDouble("font_size_pt", 11.5).toFloat(),
                    align = po.optString("align", "left"),
                    extraPlacements = extras
                )
            }
            val fields = (0 until fieldsArr.length()).map { i ->
                val f = fieldsArr.getJSONObject(i)
                val p = f.optJSONObject("placement") ?: JSONObject()
                FormFieldSpec(
                    id = f.optInt("id", i + 1),
                    sectionId = f.optString("section_id", "general"),
                    sectionTitleEn = f.optString("section_title_en", "General"),
                    sectionTitleGu = f.optString("section_title_gu", "સામાન્ય"),
                    fieldKey = f.getString("field_key"),
                    labelEn = f.getString("label_en"),
                    labelGu = f.optString("label_gu", f.getString("label_en")),
                    placeholderEn = f.optString("placeholder_en", ""),
                    placeholderGu = f.optString("placeholder_gu", ""),
                    fieldType = f.optString("field_type", "text"),
                    isRequired = f.optBoolean("is_required", true),
                    optionsJson = (f.optJSONArray("options") ?: JSONArray()).toString(),
                    profileBinding = f.optString("profile_binding", ""),
                    validationRegex = f.optString("validation_regex", ""),
                    placement = parsePlacement(p),
                    sortOrder = f.optInt("sort_order", i)
                )
            }
            return FormItem(
                id = o.getInt("id"),
                slug = o.getString("slug"),
                categoryId = o.getInt("category_id"),
                titleEn = o.getString("title_en"),
                titleGu = o.optString("title_gu", o.getString("title_en")),
                summaryEn = o.optString("summary_en", ""),
                summaryGu = o.optString("summary_gu", ""),
                departmentEn = o.optString("department_en", ""),
                departmentGu = o.optString("department_gu", ""),
                requiredDocsEn = jsonArrayToList(o.optJSONArray("required_docs_en")),
                requiredDocsGu = jsonArrayToList(o.optJSONArray("required_docs_gu")),
                instructionsEn = o.optString("instructions_en", ""),
                instructionsGu = o.optString("instructions_gu", ""),
                officialPortalUrl = o.optString("official_portal_url", ""),
                submissionType = o.optString("submission_type", "offline_print"),
                renderMode = o.optString("render_mode", "pdf_overlay"),
                badge = o.optString("badge", "none"),
                language = o.optString("language", "both"),
                searchAliases = o.optString("search_aliases", ""),
                flowTemplateEn = o.optString("flow_template_en", ""),
                flowTemplateGu = o.optString("flow_template_gu", ""),
                isFillable = o.optBoolean("is_fillable", true),
                version = o.optInt("version", 1),
                downloadCount = o.optInt("download_count", 0),
                viewCount = o.optInt("view_count", 0),
                file = fileMeta,
                fields = fields,
                updatedAt = o.optString("updated_at", "")
            )
        }

        fun formToJson(f: FormItem): JSONObject = JSONObject().apply {
            put("id", f.id)
            put("slug", f.slug)
            put("category_id", f.categoryId)
            put("title_en", f.titleEn)
            put("title_gu", f.titleGu)
            put("summary_en", f.summaryEn)
            put("summary_gu", f.summaryGu)
            put("department_en", f.departmentEn)
            put("department_gu", f.departmentGu)
            put("required_docs_en", JSONArray(f.requiredDocsEn))
            put("required_docs_gu", JSONArray(f.requiredDocsGu))
            put("instructions_en", f.instructionsEn)
            put("instructions_gu", f.instructionsGu)
            put("official_portal_url", f.officialPortalUrl)
            put("submission_type", f.submissionType)
            put("render_mode", f.renderMode)
            put("badge", f.badge)
            put("language", f.language)
            put("search_aliases", f.searchAliases)
            put("flow_template_en", f.flowTemplateEn)
            put("flow_template_gu", f.flowTemplateGu)
            put("is_fillable", f.isFillable)
            put("version", f.version)
            put("download_count", f.downloadCount)
            put("view_count", f.viewCount)
            put("updated_at", f.updatedAt)
            f.file?.let { fm ->
                put("file", JSONObject().apply {
                    put("file_name", fm.fileName)
                    put("mime_type", fm.mimeType)
                    put("file_size_bytes", fm.fileSizeBytes)
                    put("sha256_hash", fm.sha256Hash)
                    put("page_count", fm.pageCount)
                    put("download_url", fm.downloadUrl)
                })
            }
            val arr = JSONArray()
            for (fld in f.fields) {
                arr.put(JSONObject().apply {
                    put("id", fld.id)
                    put("section_id", fld.sectionId)
                    put("section_title_en", fld.sectionTitleEn)
                    put("section_title_gu", fld.sectionTitleGu)
                    put("field_key", fld.fieldKey)
                    put("label_en", fld.labelEn)
                    put("label_gu", fld.labelGu)
                    put("placeholder_en", fld.placeholderEn)
                    put("placeholder_gu", fld.placeholderGu)
                    put("field_type", fld.fieldType)
                    put("is_required", fld.isRequired)
                    put("options", JSONArray(fld.optionsJson.ifBlank { "[]" }))
                    put("profile_binding", fld.profileBinding)
                    put("validation_regex", fld.validationRegex)
                    put("sort_order", fld.sortOrder)
                    put("placement", JSONObject().apply {
                        put("page", fld.placement.page)
                        put("x_pct", fld.placement.xPct.toDouble())
                        put("y_pct", fld.placement.yPct.toDouble())
                        put("w_pct", fld.placement.wPct.toDouble())
                        put("h_pct", fld.placement.hPct.toDouble())
                        put("font_size_pt", fld.placement.fontSizePt.toDouble())
                        put("align", fld.placement.align)
                    })
                })
            }
            put("fields", arr)
        }

        private fun jsonArrayToList(arr: JSONArray?): List<String> {
            if (arr == null) return emptyList()
            return (0 until arr.length()).map { arr.optString(it, "") }.filter { it.isNotBlank() }
        }
    }
}
