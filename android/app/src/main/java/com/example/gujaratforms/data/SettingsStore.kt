package com.example.gujaratforms.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "gf_settings")

data class UserSettings(
    val language: AppLanguage = AppLanguage.EN,
    val darkTheme: Boolean = false,
    val serverUrl: String = "http://10.0.2.2:8000",
    val lastSyncAt: String = "",
    val authToken: String = "",
    val authMobile: String = "",
    val authName: String = ""
)

class SettingsStore(private val context: Context) {
    private val keyLang = stringPreferencesKey("language")
    private val keyDark = booleanPreferencesKey("dark_theme")
    private val keyServer = stringPreferencesKey("server_url")
    private val keyLastSync = stringPreferencesKey("last_sync_at")
    private val keyAuthToken = stringPreferencesKey("auth_token")
    private val keyAuthMobile = stringPreferencesKey("auth_mobile")
    private val keyAuthName = stringPreferencesKey("auth_name")

    val settingsFlow: Flow<UserSettings> = context.dataStore.data.map { prefs ->
        UserSettings(
            language = AppLanguage.fromCode(prefs[keyLang] ?: "en"),
            darkTheme = prefs[keyDark] ?: false,
            serverUrl = prefs[keyServer] ?: "http://10.0.2.2:8000",
            lastSyncAt = prefs[keyLastSync] ?: "",
            authToken = prefs[keyAuthToken] ?: "",
            authMobile = prefs[keyAuthMobile] ?: "",
            authName = prefs[keyAuthName] ?: ""
        )
    }

    suspend fun setLanguage(lang: AppLanguage) {
        context.dataStore.edit { it[keyLang] = lang.code }
    }

    suspend fun setDarkTheme(enabled: Boolean) {
        context.dataStore.edit { it[keyDark] = enabled }
    }

    suspend fun setServerUrl(url: String) {
        context.dataStore.edit { it[keyServer] = url.trim().trimEnd('/') }
    }

    suspend fun setLastSyncAt(iso: String) {
        context.dataStore.edit { it[keyLastSync] = iso }
    }

    suspend fun setAuthSession(token: String, mobile: String, name: String) {
        context.dataStore.edit {
            it[keyAuthToken] = token
            it[keyAuthMobile] = mobile
            it[keyAuthName] = name
        }
    }

    suspend fun clearAuthSession() {
        context.dataStore.edit {
            it[keyAuthToken] = ""
            it[keyAuthMobile] = ""
            it[keyAuthName] = ""
        }
    }
}
