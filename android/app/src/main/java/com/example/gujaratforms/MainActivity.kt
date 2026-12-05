package com.example.gujaratforms

import android.content.Intent
import android.graphics.Color as AndroidColor
import android.os.Bundle
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.os.LocaleListCompat
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.example.gujaratforms.data.*
import com.example.gujaratforms.ui.components.TopBrandHeader
import com.example.gujaratforms.ui.screens.*
import com.example.gujaratforms.ui.theme.BrandBlue
import com.example.gujaratforms.ui.theme.BrandOrange
import com.example.gujaratforms.ui.theme.GujaratFormsTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

class MainActivity : AppCompatActivity() {

    private lateinit var db: LocalDbHelper
    private lateinit var settingsStore: SettingsStore
    private lateinit var repo: FormsRepository

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT)
        )
        super.onCreate(savedInstanceState)
        db = LocalDbHelper(applicationContext)
        settingsStore = SettingsStore(applicationContext)
        repo = FormsRepository(applicationContext, db, ApiClient(), settingsStore)

        val initialTab = resolveShortcutRoute(intent)

        setContent {
            val settingsOrNull by settingsStore.settingsFlow.collectAsState(initial = null)
            val settings = settingsOrNull ?: UserSettings()
            val scope = rememberCoroutineScope()

            var isBootLoading by remember { mutableStateOf(true) }
            var categories by remember { mutableStateOf<List<Category>>(emptyList()) }
            var homeForms by remember { mutableStateOf<List<FormSummary>>(emptyList()) }
            var totalFormsCount by remember { mutableIntStateOf(0) }
            var totalToolsCount by remember { mutableIntStateOf(0) }
            var officialPdfCount by remember { mutableIntStateOf(28) }
            var bookmarkedIds by remember { mutableStateOf<Set<Int>>(emptySet()) }

            // On-demand cached datasets (loaded only when user opens that section, or manually refreshes)
            var allForms by remember { mutableStateOf<List<FormSummary>>(emptyList()) }
            var allFormsLoaded by remember { mutableStateOf(false) }
            var allFormsLoading by remember { mutableStateOf(false) }

            var tools by remember { mutableStateOf<List<ToolSpec>>(emptyList()) }
            var toolsLoaded by remember { mutableStateOf(false) }
            var toolsLoading by remember { mutableStateOf(false) }

            var profiles by remember { mutableStateOf<List<ApplicantProfile>>(emptyList()) }
            var profilesLoaded by remember { mutableStateOf(false) }
            var drafts by remember { mutableStateOf<List<FormDraft>>(emptyList()) }
            var pdfFiles by remember { mutableStateOf<List<File>>(emptyList()) }
            var bookmarkedForms by remember { mutableStateOf<List<FormSummary>>(emptyList()) }
            var libraryLoaded by remember { mutableStateOf(false) }
            var libraryLoading by remember { mutableStateOf(false) }

            var activePdfFile by remember { mutableStateOf<File?>(null) }
            var searchSeedQuery by remember { mutableStateOf("") }

            DisposableEffect(settings.darkTheme) {
                enableEdgeToEdge(
                    statusBarStyle = if (settings.darkTheme) {
                        SystemBarStyle.dark(AndroidColor.TRANSPARENT)
                    } else {
                        SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT)
                    },
                    navigationBarStyle = if (settings.darkTheme) {
                        SystemBarStyle.dark(AndroidColor.TRANSPARENT)
                    } else {
                        SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT)
                    }
                )
                onDispose {}
            }

            fun ensureAllFormsLoaded(force: Boolean = false) {
                if ((allFormsLoaded && !force) || allFormsLoading) return
                allFormsLoading = true
                scope.launch {
                    val loaded = repo.loadAllFormSummaries()
                    allForms = loaded
                    totalFormsCount = loaded.size
                    allFormsLoaded = true
                    allFormsLoading = false
                }
            }

            fun ensureToolsLoaded(force: Boolean = false) {
                if ((toolsLoaded && !force) || toolsLoading) return
                toolsLoading = true
                scope.launch {
                    val loaded = repo.loadTools()
                    tools = loaded
                    totalToolsCount = loaded.size
                    toolsLoaded = true
                    toolsLoading = false
                }
            }

            fun ensureLibraryLoaded(force: Boolean = false) {
                if ((libraryLoaded && !force) || libraryLoading) return
                libraryLoading = true
                scope.launch {
                    val b = repo.loadLibraryBundle()
                    profiles = b.profiles
                    profilesLoaded = true
                    drafts = b.drafts
                    pdfFiles = b.pdfFiles
                    bookmarkedForms = b.bookmarkedForms
                    libraryLoaded = true
                    libraryLoading = false
                }
            }

            fun ensureProfilesLoaded() {
                if (profilesLoaded) return
                scope.launch {
                    profiles = withContext(Dispatchers.IO) { db.getProfiles() }
                    profilesLoaded = true
                }
            }

            fun toggleBookmarkFast(formId: Int) {
                bookmarkedIds = if (formId in bookmarkedIds) bookmarkedIds - formId else bookmarkedIds + formId
                scope.launch(Dispatchers.IO) {
                    db.toggleBookmark(formId)
                    val latestIds = db.getBookmarkedIds()
                    val latestBookmarked = if (libraryLoaded) db.getBookmarkedFormSummaries() else null
                    withContext(Dispatchers.Main) {
                        bookmarkedIds = latestIds
                        if (latestBookmarked != null) bookmarkedForms = latestBookmarked
                    }
                }
            }

            // Minimal startup boot: only categories + top 36 lightweight home summaries + counts
            LaunchedEffect(Unit) {
                repo.ensureSeeded()
                val boot = repo.loadStartupBundle()
                categories = boot.categories
                homeForms = boot.homeForms
                totalFormsCount = boot.totalFormsCount
                totalToolsCount = boot.toolsCount
                officialPdfCount = boot.officialPdfCount
                bookmarkedIds = boot.bookmarkedIds
                isBootLoading = false
            }

            GujaratFormsTheme(darkTheme = settings.darkTheme) {
                if (isBootLoading || settingsOrNull == null) {
                    BrandLoadingScreen(lang = settings.language)
                } else if (settings.authMobile.isBlank()) {
                    AuthScreen(
                        lang = settings.language,
                        onToggleLanguage = { newLang ->
                            scope.launch {
                                settingsStore.setLanguage(newLang)
                                AppCompatDelegate.setApplicationLocales(
                                    LocaleListCompat.forLanguageTags(newLang.code)
                                )
                            }
                        },
                        onLogin = { mob, pw, onDone ->
                            scope.launch {
                                val res = repo.loginAccount(settings.serverUrl, mob, pw)
                                onDone(res.exceptionOrNull()?.message)
                            }
                        },
                        onRegister = { name, mob, pw, onDone ->
                            scope.launch {
                                val res = repo.registerAccount(settings.serverUrl, name, mob, pw)
                                onDone(res.exceptionOrNull()?.message)
                            }
                        }
                    )
                } else {
                    val navController = rememberNavController()
                    val backStack by navController.currentBackStackEntryAsState()
                    val currentRoute = backStack?.destination?.route

                    fun navigateTopTab(route: String) {
                        navController.navigate(route) {
                            popUpTo(navController.graph.findStartDestination().id) {
                                saveState = true
                            }
                            launchSingleTop = true
                            restoreState = true
                        }
                    }

                    val topRoutes = setOf("home", "all_forms", "tools", "library", "settings")

                    Scaffold(
                        contentWindowInsets = WindowInsets(0, 0, 0, 0),
                        topBar = {
                            if (currentRoute in topRoutes) {
                                TopBrandHeader(
                                    lang = settings.language,
                                    onToggleLanguage = { newLang ->
                                        scope.launch {
                                            settingsStore.setLanguage(newLang)
                                            AppCompatDelegate.setApplicationLocales(
                                                LocaleListCompat.forLanguageTags(newLang.code)
                                            )
                                        }
                                    }
                                )
                            }
                        },
                        bottomBar = {
                            if (currentRoute in topRoutes) {
                                NavigationBar(
                                    windowInsets = WindowInsets.safeDrawing.only(
                                        WindowInsetsSides.Bottom + WindowInsetsSides.Horizontal
                                    )
                                ) {
                                    NavigationBarItem(
                                        selected = currentRoute == "home",
                                        onClick = { navigateTopTab("home") },
                                        icon = { Icon(Icons.Default.Home, contentDescription = null) },
                                        label = { Text(stringResource(R.string.tab_home), maxLines = 1) }
                                    )
                                    NavigationBarItem(
                                        selected = currentRoute == "all_forms",
                                        onClick = { navigateTopTab("all_forms") },
                                        icon = { Icon(Icons.Default.Description, contentDescription = null) },
                                        label = { Text(stringResource(R.string.tab_all_forms), maxLines = 1) }
                                    )
                                    NavigationBarItem(
                                        selected = currentRoute == "tools",
                                        onClick = { navigateTopTab("tools") },
                                        icon = { Icon(Icons.Default.Build, contentDescription = null) },
                                        label = { Text(stringResource(R.string.tab_tools), maxLines = 1) }
                                    )
                                    NavigationBarItem(
                                        selected = currentRoute == "library",
                                        onClick = { navigateTopTab("library") },
                                        icon = { Icon(Icons.Default.FolderShared, contentDescription = null) },
                                        label = { Text(stringResource(R.string.tab_library), maxLines = 1) }
                                    )
                                    NavigationBarItem(
                                        selected = currentRoute == "settings",
                                        onClick = { navigateTopTab("settings") },
                                        icon = { Icon(Icons.Default.Settings, contentDescription = null) },
                                        label = { Text(stringResource(R.string.tab_settings), maxLines = 1) }
                                    )
                                }
                            }
                        }
                    ) { padding ->
                        NavHost(
                            navController = navController,
                            startDestination = initialTab,
                            modifier = Modifier
                                .padding(padding)
                                .consumeWindowInsets(padding)
                        ) {
                            composable("home") {
                                HomeScreen(
                                    forms = homeForms,
                                    totalFormsCount = totalFormsCount,
                                    officialPdfCount = officialPdfCount,
                                    lang = settings.language,
                                    bookmarkedIds = bookmarkedIds,
                                    totalToolsCount = totalToolsCount,
                                    onToggleBookmark = { id -> toggleBookmarkFast(id) },
                                    onOpenSearch = { q ->
                                        searchSeedQuery = q
                                        navigateTopTab("all_forms")
                                    },
                                    onOpenFormDetail = { id -> navController.navigate("form_detail/$id") },
                                    onCreatePdf = { id -> navController.navigate("form_filler/$id") },
                                    onOpenTools = { navigateTopTab("tools") }
                                )
                            }
                            composable("all_forms") {
                                LaunchedEffect(Unit) { ensureAllFormsLoaded() }
                                AllFormsScreen(
                                    initialQuery = searchSeedQuery,
                                    categories = categories,
                                    forms = allForms,
                                    isLoadingForms = allFormsLoading,
                                    onRefresh = { ensureAllFormsLoaded(force = true) },
                                    lang = settings.language,
                                    bookmarkedIds = bookmarkedIds,
                                    onToggleBookmark = { id -> toggleBookmarkFast(id) },
                                    onOpenFormDetail = { id -> navController.navigate("form_detail/$id") },
                                    onCreatePdf = { id -> navController.navigate("form_filler/$id") }
                                )
                            }
                            composable("tools") {
                                LaunchedEffect(Unit) { ensureToolsLoaded() }
                                ToolsScreen(
                                    tools = tools,
                                    isLoadingTools = toolsLoading,
                                    onRefresh = { ensureToolsLoaded(force = true) },
                                    lang = settings.language,
                                    onOpenTool = { slug -> navController.navigate("tool_runner/$slug") }
                                )
                            }
                            composable("tool_runner/{slug}") { entry ->
                                val slug = entry.arguments?.getString("slug").orEmpty()
                                LaunchedEffect(Unit) { ensureToolsLoaded() }
                                val tool = tools.firstOrNull { it.slug == slug }
                                if (tool != null) {
                                    ToolRunnerScreen(
                                        tool = tool,
                                        lang = settings.language,
                                        onOpenPdf = { file ->
                                            activePdfFile = file
                                            libraryLoaded = false
                                            navController.navigate("pdf_viewer")
                                        },
                                        onBack = { navController.popBackStack() }
                                    )
                                } else {
                                    CenteredScreenLoader()
                                }
                            }
                            composable("library") {
                                LaunchedEffect(Unit) { ensureLibraryLoaded() }
                                LibraryProfilesScreen(
                                    lang = settings.language,
                                    profiles = profiles,
                                    drafts = drafts,
                                    pdfFiles = pdfFiles,
                                    bookmarkedForms = bookmarkedForms,
                                    isLoadingLibrary = libraryLoading,
                                    onRefresh = { ensureLibraryLoaded(force = true) },
                                    onSaveProfile = { prof ->
                                        scope.launch {
                                            withContext(Dispatchers.IO) { db.saveProfile(prof) }
                                            ensureLibraryLoaded(force = true)
                                        }
                                    },
                                    onDeleteProfile = { id ->
                                        scope.launch {
                                            withContext(Dispatchers.IO) { db.deleteProfile(id) }
                                            ensureLibraryLoaded(force = true)
                                        }
                                    },
                                    onOpenDraft = { formId -> navController.navigate("form_filler/$formId") },
                                    onDeleteDraft = { id ->
                                        scope.launch {
                                            withContext(Dispatchers.IO) { db.deleteDraft(id) }
                                            ensureLibraryLoaded(force = true)
                                        }
                                    },
                                    onOpenPdf = { file ->
                                        activePdfFile = file
                                        navController.navigate("pdf_viewer")
                                    },
                                    onOpenFormDetail = { id -> navController.navigate("form_detail/$id") }
                                )
                            }
                            composable("settings") {
                                SettingsScreen(
                                    settings = settings,
                                    onSelectLanguage = { newLang ->
                                        scope.launch {
                                            settingsStore.setLanguage(newLang)
                                            AppCompatDelegate.setApplicationLocales(
                                                LocaleListCompat.forLanguageTags(newLang.code)
                                            )
                                        }
                                    },
                                    onToggleDarkTheme = { enabled ->
                                        scope.launch { settingsStore.setDarkTheme(enabled) }
                                    },
                                    onClearCache = {
                                        val n = repo.clearPdfCache()
                                        libraryLoaded = false
                                        n
                                    },
                                    onLogout = {
                                        scope.launch { settingsStore.clearAuthSession() }
                                    }
                                )
                            }
                            composable("form_detail/{id}") { entry ->
                                val id = entry.arguments?.getString("id")?.toIntOrNull() ?: 0
                                var form by remember(id) { mutableStateOf<FormItem?>(null) }
                                var hasOfflinePdf by remember(id) { mutableStateOf(false) }

                                LaunchedEffect(id) {
                                    val loaded = repo.loadFormById(id)
                                    form = loaded
                                    if (loaded != null) {
                                        hasOfflinePdf = withContext(Dispatchers.IO) {
                                            repo.getCachedBlankPdf(loaded).exists()
                                        }
                                    }
                                }

                                val currentForm = form
                                if (currentForm == null) {
                                    CenteredScreenLoader()
                                } else {
                                    FormDetailScreen(
                                        form = currentForm,
                                        lang = settings.language,
                                        isBookmarked = currentForm.id in bookmarkedIds,
                                        hasOfflinePdf = hasOfflinePdf,
                                        onBack = { navController.popBackStack() },
                                        onToggleBookmark = { toggleBookmarkFast(currentForm.id) },
                                        onFillForm = { navController.navigate("form_filler/${currentForm.id}") },
                                        onViewBlankPdf = {
                                            scope.launch {
                                                val cached = withContext(Dispatchers.IO) { repo.getCachedBlankPdf(currentForm) }
                                                activePdfFile = cached
                                                navController.navigate("pdf_viewer")
                                            }
                                        },
                                        onDownloadBlankPdf = {
                                            scope.launch {
                                                val downloaded = repo.downloadBlankPdfIfPossible(settings.serverUrl, currentForm)
                                                if (downloaded != null) {
                                                    hasOfflinePdf = true
                                                    libraryLoaded = false
                                                    activePdfFile = downloaded
                                                    navController.navigate("pdf_viewer")
                                                } else {
                                                    val previewFile = withContext(Dispatchers.IO) {
                                                        com.example.gujaratforms.pdf.PdfEngine.generateFilledPdf(
                                                            this@MainActivity,
                                                            currentForm,
                                                            emptyMap(),
                                                            settings.language,
                                                            null
                                                        )
                                                    }
                                                    activePdfFile = previewFile
                                                    navController.navigate("pdf_viewer")
                                                }
                                            }
                                        }
                                    )
                                }
                            }
                            composable("form_filler/{id}") { entry ->
                                val id = entry.arguments?.getString("id")?.toIntOrNull() ?: 0
                                var form by remember(id) { mutableStateOf<FormItem?>(null) }
                                var initialDraft by remember(id) { mutableStateOf<FormDraft?>(null) }

                                LaunchedEffect(id) {
                                    ensureProfilesLoaded()
                                    val loaded = repo.loadFormById(id)
                                    val draft = withContext(Dispatchers.IO) { db.getLatestDraftForForm(id) }
                                    form = loaded
                                    initialDraft = draft
                                }

                                val currentForm = form
                                if (currentForm == null) {
                                    CenteredScreenLoader()
                                } else {
                                    FormFillerScreen(
                                        form = currentForm,
                                        lang = settings.language,
                                        profiles = profiles,
                                        initialDraft = initialDraft,
                                        blankPdfProvider = {
                                            repo.downloadBlankPdfIfPossible(settings.serverUrl, currentForm)
                                        },
                                        onSaveDraft = { d ->
                                            val savedId = db.saveDraft(d)
                                            libraryLoaded = false
                                            savedId
                                        },
                                        onPdfGenerated = { file ->
                                            activePdfFile = file
                                            libraryLoaded = false
                                            navController.navigate("pdf_viewer")
                                        },
                                        onBack = { navController.popBackStack() }
                                    )
                                }
                            }
                            composable("pdf_viewer") {
                                activePdfFile?.let { file ->
                                    PdfViewerScreen(
                                        pdfFile = file,
                                        lang = settings.language,
                                        onBack = { navController.popBackStack() }
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    private fun resolveShortcutRoute(intent: Intent?): String {
        val data = intent?.dataString.orEmpty()
        return when {
            data.contains("all-forms") -> "all_forms"
            data.contains("tools") -> "tools"
            else -> "home"
        }
    }
}

@Composable
private fun CenteredScreenLoader() {
    Box(
        modifier = Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing),
        contentAlignment = Alignment.Center
    ) {
        CircularProgressIndicator(color = BrandBlue)
    }
}

@Composable
private fun BrandLoadingScreen(lang: AppLanguage) {
    val bgBrush = remember { Brush.verticalGradient(listOf(BrandBlue, Color(0xFF1E3A8A))) }
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(bgBrush)
            .windowInsetsPadding(WindowInsets.safeDrawing)
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(76.dp)
                    .clip(RoundedCornerShape(20.dp))
                    .background(Color.White),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Description,
                    contentDescription = null,
                    tint = BrandBlue,
                    modifier = Modifier.size(42.dp)
                )
            }
            Text(
                text = if (lang == AppLanguage.GU) "ગુજરાત ફોર્મ્સ" else "Gujarat Forms",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
            Text(
                text = if (lang == AppLanguage.GU) {
                    "સરકારી ફોર્મ્સ અને સત્તાવાર PDF તૈયાર થઈ રહ્યા છે..."
                } else {
                    "Preparing Forms & Official PDFs..."
                },
                style = MaterialTheme.typography.bodyMedium,
                color = Color.White.copy(alpha = 0.9f)
            )
            Spacer(Modifier.height(6.dp))
            LinearProgressIndicator(
                modifier = Modifier
                    .width(200.dp)
                    .height(6.dp)
                    .clip(RoundedCornerShape(6.dp)),
                color = BrandOrange,
                trackColor = Color.White.copy(alpha = 0.25f)
            )
        }
    }
}
