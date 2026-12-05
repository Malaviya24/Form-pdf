package com.example.gujaratforms.data

import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.io.File
import java.util.concurrent.TimeUnit

class ApiClient {
    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(25, TimeUnit.SECONDS)
        .build()

    fun fetchBootstrap(baseUrl: String): JSONObject {
        val req = Request.Builder().url("${baseUrl.trimEnd('/')}/api/v1/bootstrap").get().build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) error("Bootstrap failed: HTTP ${resp.code}")
            return JSONObject(resp.body?.string() ?: "{}")
        }
    }

    fun fetchSync(baseUrl: String, since: String? = null): JSONObject {
        val url = buildString {
            append(baseUrl.trimEnd('/'))
            append("/api/v1/sync")
            if (!since.isNullOrBlank()) {
                append("?since=").append(since)
            }
        }
        val req = Request.Builder().url(url).get().build()
        client.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) error("Sync failed: HTTP ${resp.code}")
            return JSONObject(resp.body?.string() ?: "{}")
        }
    }

    fun downloadPdf(baseUrl: String, formId: Int, targetFile: File, knownEtag: String?): Boolean {
        val builder = Request.Builder()
            .url("${baseUrl.trimEnd('/')}/api/v1/forms/$formId/file")
            .get()
        if (!knownEtag.isNullOrBlank()) {
            builder.header("If-None-Match", "\"$knownEtag\"")
        }
        client.newCall(builder.build()).execute().use { resp ->
            if (resp.code == 304 && targetFile.exists()) return true
            if (!resp.isSuccessful) error("PDF download failed: HTTP ${resp.code}")
            val bytes = resp.body?.bytes() ?: error("Empty PDF response")
            targetFile.parentFile?.mkdirs()
            targetFile.writeBytes(bytes)
            return true
        }
    }

    fun postEvent(baseUrl: String, formId: Int, event: String) {
        val body = JSONObject().put("event", event).toString()
            .toRequestBody("application/json".toMediaType())
        val req = Request.Builder()
            .url("${baseUrl.trimEnd('/')}/api/v1/forms/$formId/events")
            .post(body)
            .build()
        runCatching { client.newCall(req).execute().close() }
    }

    fun registerUser(baseUrl: String, fullName: String, mobile: String, password: String): JSONObject {
        val body = JSONObject()
            .put("full_name", fullName)
            .put("mobile", mobile)
            .put("password", password)
            .toString()
            .toRequestBody("application/json".toMediaType())
        val req = Request.Builder()
            .url("${baseUrl.trimEnd('/')}/api/v1/auth/register")
            .post(body)
            .build()
        client.newCall(req).execute().use { resp ->
            val txt = resp.body?.string() ?: "{}"
            val obj = JSONObject(txt)
            if (!resp.isSuccessful) error(obj.optString("detail", "Registration failed (HTTP ${resp.code})"))
            return obj
        }
    }

    fun loginUser(baseUrl: String, mobile: String, password: String): JSONObject {
        val body = JSONObject()
            .put("mobile", mobile)
            .put("password", password)
            .toString()
            .toRequestBody("application/json".toMediaType())
        val req = Request.Builder()
            .url("${baseUrl.trimEnd('/')}/api/v1/auth/login")
            .post(body)
            .build()
        client.newCall(req).execute().use { resp ->
            val txt = resp.body?.string() ?: "{}"
            val obj = JSONObject(txt)
            if (!resp.isSuccessful) error(obj.optString("detail", "Login failed (HTTP ${resp.code})"))
            return obj
        }
    }
}
