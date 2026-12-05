package com.example.gujaratforms.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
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
import com.example.gujaratforms.R
import com.example.gujaratforms.data.AppLanguage
import com.example.gujaratforms.data.Category
import com.example.gujaratforms.data.FormSummary
import com.example.gujaratforms.data.bi
import com.example.gujaratforms.ui.components.FormTableRow
import com.example.gujaratforms.ui.theme.BrandBlue
import com.example.gujaratforms.ui.theme.BrandOrange
import com.example.gujaratforms.ui.theme.BrandPeachHeader
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AllFormsScreen(
    initialQuery: String,
    categories: List<Category>,
    forms: List<FormSummary>,
    isLoadingForms: Boolean,
    onRefresh: () -> Unit,
    lang: AppLanguage,
    bookmarkedIds: Set<Int>,
    onToggleBookmark: (Int) -> Unit,
    onOpenFormDetail: (Int) -> Unit,
    onCreatePdf: (Int) -> Unit
) {
    var query by remember(initialQuery) { mutableStateOf(initialQuery) }
    var debouncedQuery by remember(initialQuery) { mutableStateOf(initialQuery) }
    var selectedCategoryId by remember { mutableStateOf<Int?>(null) }
    var sortFilter by remember { mutableStateOf("all") } // all | most_downloaded | upcoming
    var currentPage by remember { mutableIntStateOf(1) }
    var showCategoriesSheet by remember { mutableStateOf(false) }
    val listState = rememberLazyListState()
    val scope = rememberCoroutineScope()

    LaunchedEffect(query) {
        if (query.isBlank()) {
            debouncedQuery = ""
        } else {
            delay(180)
            debouncedQuery = query
        }
    }

    val pageSize = 15

    val categoryCounts = remember(forms) {
        forms.groupingBy { it.categoryId }.eachCount()
    }

    val filteredForms = remember(debouncedQuery, selectedCategoryId, sortFilter, forms) {
        val trimmed = debouncedQuery.trim()
        val qLower = trimmed.lowercase()
        val byQuery = if (trimmed.isEmpty()) {
            forms
        } else {
            forms.filter { f ->
                f.titleEn.lowercase().contains(qLower) ||
                    f.titleGu.contains(trimmed) ||
                    f.summaryEn.lowercase().contains(qLower) ||
                    f.summaryGu.contains(trimmed) ||
                    f.searchAliases.lowercase().contains(qLower) ||
                    f.departmentEn.lowercase().contains(qLower) ||
                    f.departmentGu.contains(trimmed)
            }
        }
        val byCat = if (selectedCategoryId == null) byQuery else byQuery.filter { it.categoryId == selectedCategoryId }
        when (sortFilter) {
            "most_downloaded" -> byCat.sortedByDescending { it.downloadCount }
            "upcoming" -> byCat.filter { it.badge in listOf("upcoming", "new", "updated") }.ifEmpty { byCat }
            else -> byCat
        }
    }

    LaunchedEffect(debouncedQuery, selectedCategoryId, sortFilter) {
        currentPage = 1
    }

    val totalPages = ((filteredForms.size + pageSize - 1) / pageSize).coerceAtLeast(1)
    val safePage = currentPage.coerceIn(1, totalPages)
    val startIdx = (safePage - 1) * pageSize
    val pageItems = remember(filteredForms, safePage) {
        filteredForms.drop(startIdx).take(pageSize)
    }

    val activeCatName = categories.firstOrNull { it.id == selectedCategoryId }?.let { bi(it.nameEn, it.nameGu, lang) }
        ?: (if (lang == AppLanguage.GU) "બધી કેટેગરી" else "All categories")

    LazyColumn(
        state = listState,
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.Top
    ) {
        // Title + Count Badge + Orange Reset button (matching screenshot top right)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = if (lang == AppLanguage.GU) "બધા ફોર્મ્સ" else "All forms",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.width(8.dp))
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFFDBEAFE))
                            .padding(horizontal = 8.dp, vertical = 3.dp)
                    ) {
                        Text(
                            text = "${filteredForms.size} forms",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = BrandBlue
                        )
                    }
                }

                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    IconButton(onClick = onRefresh, enabled = !isLoadingForms, modifier = Modifier.size(34.dp)) {
                        Icon(Icons.Default.Sync, contentDescription = "Reload forms", tint = BrandBlue)
                    }
                    Button(
                        onClick = {
                            query = ""
                            debouncedQuery = ""
                            selectedCategoryId = null
                            sortFilter = "all"
                            currentPage = 1
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = BrandOrange, contentColor = Color.White),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier.defaultMinSize(minHeight = 36.dp)
                    ) {
                        Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Reset", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
        }

        // Search Box
        item {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text(stringResource(R.string.search_forms_hint), style = MaterialTheme.typography.bodySmall) },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                trailingIcon = {
                    if (query.isNotEmpty()) {
                        IconButton(onClick = { query = "" }) {
                            Icon(Icons.Default.Clear, contentDescription = "Clear")
                        }
                    }
                },
                singleLine = true,
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = MaterialTheme.colorScheme.surface,
                    unfocusedContainerColor = MaterialTheme.colorScheme.surface
                ),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(10.dp))
        }

        // Mode Pills + Categories Drawer Button (All forms | Most Downloaded | Upcoming | Categories 12)
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item {
                    FilterChip(
                        selected = true,
                        onClick = { showCategoriesSheet = true },
                        leadingIcon = { Icon(Icons.Default.Folder, contentDescription = null, modifier = Modifier.size(16.dp)) },
                        trailingIcon = { Icon(Icons.Default.ArrowDropDown, contentDescription = null, modifier = Modifier.size(18.dp)) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = if (selectedCategoryId != null) BrandBlue else Color(0xFFE2E8F0),
                            selectedLabelColor = if (selectedCategoryId != null) Color.White else Color(0xFF0F172A),
                            selectedLeadingIconColor = if (selectedCategoryId != null) Color.White else BrandOrange,
                            selectedTrailingIconColor = if (selectedCategoryId != null) Color.White else Color(0xFF0F172A)
                        ),
                        label = { Text(activeCatName, maxLines = 1) }
                    )
                }
                val modes = listOf(
                    "all" to "All forms",
                    "most_downloaded" to "Most Downloaded",
                    "upcoming" to "Upcoming"
                )
                items(modes) { (key, label) ->
                    FilterChip(
                        selected = sortFilter == key,
                        onClick = { sortFilter = key },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = BrandBlue,
                            selectedLabelColor = Color.White
                        ),
                        label = { Text(label) }
                    )
                }
            }
            Spacer(Modifier.height(8.dp))
        }

        // Quick horizontal folder chips with counts (just like screenshot sidebar!)
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(categories, key = { it.id }) { cat ->
                    val cnt = categoryCounts[cat.id] ?: 0
                    val sel = selectedCategoryId == cat.id
                    Surface(
                        onClick = { selectedCategoryId = if (sel) null else cat.id },
                        shape = RoundedCornerShape(10.dp),
                        color = if (sel) BrandBlue else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, if (sel) BrandBlue else MaterialTheme.colorScheme.outline)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                Icons.Default.Folder,
                                contentDescription = null,
                                tint = if (sel) Color.White else BrandOrange,
                                modifier = Modifier.size(15.dp)
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(
                                text = bi(cat.nameEn, cat.nameGu, lang),
                                style = MaterialTheme.typography.labelMedium,
                                color = if (sel) Color.White else MaterialTheme.colorScheme.onSurface
                            )
                            Spacer(Modifier.width(6.dp))
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (sel) Color.White.copy(alpha = 0.22f) else Color(0xFFF1F5F9))
                                    .padding(horizontal = 6.dp, vertical = 1.dp)
                            ) {
                                Text(
                                    text = "$cnt",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = if (sel) Color.White else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
        }

        // Main Orange-Headered Table (Virtualized rows for smooth 60fps scrolling)
        if (isLoadingForms && forms.isEmpty()) {
            item {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    CircularProgressIndicator(color = BrandBlue)
                    Text(
                        text = if (lang == AppLanguage.GU) "ફોર્મ્સ લોડ થઈ રહ્યા છે..." else "Loading forms...",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        } else if (pageItems.isEmpty()) {
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Text(
                        text = if (lang == AppLanguage.GU) "કોઈ ફોર્મ મળ્યું નથી. Reset દબાવો." else "No forms matched. Tap Reset.",
                        modifier = Modifier.padding(24.dp),
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        } else {
            item(key = "table_header") {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Brush.horizontalGradient(listOf(BrandPeachHeader, Color(0xFFFDBA74))))
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (lang == AppLanguage.GU) "ફોર્મની વિગત" else "TITLE & DESCRIPTION",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF431407)
                        )
                        Text(
                            text = if (lang == AppLanguage.GU) "એક્શન" else "ACTION",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF431407)
                        )
                    }
                }
            }

            itemsIndexed(pageItems, key = { _, f -> f.id }) { idx, form ->
                val isLast = idx == pageItems.lastIndex
                val rowShape = if (isLast) RoundedCornerShape(bottomStart = 14.dp, bottomEnd = 14.dp) else RoundedCornerShape(0.dp)
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = rowShape,
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(0.5.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.7f))
                ) {
                    FormTableRow(
                        form = form,
                        lang = lang,
                        isBookmarked = form.id in bookmarkedIds,
                        onToggleBookmark = { onToggleBookmark(form.id) },
                        onOpenDetail = { onOpenFormDetail(form.id) },
                        onCreatePdf = { onCreatePdf(form.id) }
                    )
                }
            }

            // Pagination footer ("Showing X-Y of 141 forms" + page buttons < 1 2 3 ... >)
            item {
                Spacer(Modifier.height(10.dp))
                val endIdx = (startIdx + pageItems.size).coerceAtMost(filteredForms.size)
                Column(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = "Showing ${startIdx + 1}-$endIdx of ${filteredForms.size} forms",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    if (totalPages > 1) {
                        LazyRow(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            item {
                                FilledTonalIconButton(
                                    enabled = safePage > 1,
                                    onClick = {
                                        currentPage = safePage - 1
                                        scope.launch { listState.scrollToItem(0) }
                                    },
                                    modifier = Modifier.size(34.dp)
                                ) {
                                    Icon(Icons.AutoMirrored.Filled.KeyboardArrowLeft, contentDescription = "Prev")
                                }
                            }
                            items((1..totalPages).toList()) { p ->
                                val isCurr = p == safePage
                                Surface(
                                    onClick = {
                                        currentPage = p
                                        scope.launch { listState.scrollToItem(0) }
                                    },
                                    shape = RoundedCornerShape(8.dp),
                                    color = if (isCurr) BrandBlue else MaterialTheme.colorScheme.surface,
                                    border = BorderStroke(1.dp, if (isCurr) BrandBlue else MaterialTheme.colorScheme.outline)
                                ) {
                                    Text(
                                        text = "$p",
                                        color = if (isCurr) Color.White else MaterialTheme.colorScheme.onSurface,
                                        fontWeight = if (isCurr) FontWeight.Bold else FontWeight.Normal,
                                        style = MaterialTheme.typography.labelMedium,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                                    )
                                }
                            }
                            item {
                                FilledTonalIconButton(
                                    enabled = safePage < totalPages,
                                    onClick = {
                                        currentPage = safePage + 1
                                        scope.launch { listState.scrollToItem(0) }
                                    },
                                    modifier = Modifier.size(34.dp)
                                ) {
                                    Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = "Next")
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showCategoriesSheet) {
        ModalBottomSheet(onDismissRequest = { showCategoriesSheet = false }) {
            Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (lang == AppLanguage.GU) "કેટેગરી (${categories.size})" else "Categories (${categories.size})",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    TextButton(onClick = {
                        selectedCategoryId = null
                        showCategoriesSheet = false
                    }) {
                        Text("All (${forms.size})")
                    }
                }

                LazyColumn(
                    modifier = Modifier.heightIn(max = 420.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                    contentPadding = PaddingValues(bottom = 20.dp)
                ) {
                    item {
                        CategoryDrawerRow(
                            label = if (lang == AppLanguage.GU) "બધી કેટેગરી" else "All categories",
                            count = forms.size,
                            selected = selectedCategoryId == null,
                            onClick = {
                                selectedCategoryId = null
                                showCategoriesSheet = false
                            }
                        )
                    }
                    items(categories, key = { it.id }) { cat ->
                        CategoryDrawerRow(
                            label = bi(cat.nameEn, cat.nameGu, lang),
                            count = categoryCounts[cat.id] ?: 0,
                            selected = selectedCategoryId == cat.id,
                            onClick = {
                                selectedCategoryId = cat.id
                                showCategoriesSheet = false
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CategoryDrawerRow(
    label: String,
    count: Int,
    selected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        modifier = Modifier.fillMaxWidth().clickable(onClick = onClick),
        shape = RoundedCornerShape(10.dp),
        color = if (selected) BrandBlue else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                Icon(
                    Icons.Default.Folder,
                    contentDescription = null,
                    tint = if (selected) Color.White else BrandOrange,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(Modifier.width(10.dp))
                Text(
                    text = label,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                    color = if (selected) Color.White else MaterialTheme.colorScheme.onSurface
                )
            }
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (selected) Color.White.copy(alpha = 0.25f) else Color.White)
                    .padding(horizontal = 8.dp, vertical = 2.dp)
            ) {
                Text(
                    text = "$count",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = if (selected) Color.White else MaterialTheme.colorScheme.onSurface
                )
            }
        }
    }
}
