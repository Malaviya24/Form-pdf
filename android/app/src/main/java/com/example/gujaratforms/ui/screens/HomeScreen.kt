package com.example.gujaratforms.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Search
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
import com.example.gujaratforms.data.FormSummary
import com.example.gujaratforms.ui.components.FormTableRow
import com.example.gujaratforms.ui.theme.BrandBlue
import com.example.gujaratforms.ui.theme.BrandOrange
import com.example.gujaratforms.ui.theme.BrandPeachHeader

@Composable
fun HomeScreen(
    forms: List<FormSummary>,
    totalFormsCount: Int,
    officialPdfCount: Int,
    lang: AppLanguage,
    bookmarkedIds: Set<Int>,
    totalToolsCount: Int,
    onToggleBookmark: (Int) -> Unit,
    onOpenSearch: (String) -> Unit,
    onOpenFormDetail: (Int) -> Unit,
    onCreatePdf: (Int) -> Unit,
    onOpenTools: () -> Unit
) {
    var quickQuery by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf("most_downloaded") }
    val heroBrush = remember {
        Brush.linearGradient(listOf(BrandBlue, Color(0xFF1E40AF), Color(0xFF0369A1)))
    }
    val tableHeaderBrush = remember {
        Brush.horizontalGradient(listOf(BrandPeachHeader, Color(0xFFFDBA74)))
    }

    val filteredForms = remember(forms, selectedFilter) {
        val base = when (selectedFilter) {
            "trending" -> forms.filter { it.badge == "trending" || it.badge == "new" || it.badge == "updated" }
            "upcoming" -> forms.filter { it.badge == "upcoming" || it.badge == "new" }
            else -> forms.sortedByDescending { it.downloadCount }
        }
        base.take(8)
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.Top
    ) {
        item(key = "hero") {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(heroBrush)
                    .padding(16.dp)
            ) {
                Column {
                    Text(
                        text = stringResource(R.string.hero_title),
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = stringResource(R.string.hero_subtitle),
                        style = MaterialTheme.typography.bodySmall,
                        color = Color.White.copy(alpha = 0.92f)
                    )
                    Spacer(Modifier.height(12.dp))
                    OutlinedTextField(
                        value = quickQuery,
                        onValueChange = { quickQuery = it },
                        placeholder = {
                            Text(
                                stringResource(R.string.search_forms_hint),
                                style = MaterialTheme.typography.bodySmall
                            )
                        },
                        singleLine = true,
                        trailingIcon = {
                            IconButton(onClick = { onOpenSearch(quickQuery) }) {
                                Icon(Icons.Default.Search, contentDescription = "Search", tint = BrandOrange)
                            }
                        },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color.White,
                            unfocusedContainerColor = Color.White,
                            focusedTextColor = Color(0xFF0F172A),
                            unfocusedTextColor = Color(0xFF0F172A)
                        ),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }

        item(key = "stats") {
            Spacer(Modifier.height(12.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                StatPill(
                    modifier = Modifier.weight(1f),
                    value = "$totalFormsCount",
                    label = if (lang == AppLanguage.GU) "ઉપલબ્ધ ફોર્મ" else "Available Forms",
                    onClick = { onOpenSearch("") }
                )
                StatPill(
                    modifier = Modifier.weight(1f),
                    value = "$totalToolsCount",
                    label = if (lang == AppLanguage.GU) "ફ્રી ટૂલ્સ" else "Free Tools",
                    onClick = onOpenTools
                )
                StatPill(
                    modifier = Modifier.weight(1f),
                    value = "$officialPdfCount",
                    label = if (lang == AppLanguage.GU) "સરકારી PDFs" else "Official PDFs"
                )
            }
            Spacer(Modifier.height(12.dp))
        }

        item(key = "filter_chips") {
            val filters = listOf(
                "most_downloaded" to (if (lang == AppLanguage.GU) "સૌથી વધુ ડાઉનલોડ" else "Most Downloaded"),
                "trending" to (if (lang == AppLanguage.GU) "ટ્રેન્ડિંગ" else "Trending"),
                "upcoming" to (if (lang == AppLanguage.GU) "આગામી ફોર્મ" else "Upcoming Forms")
            )
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(filters) { (key, label) ->
                    FilterChip(
                        selected = selectedFilter == key,
                        onClick = { selectedFilter = key },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = BrandBlue,
                            selectedLabelColor = Color.White
                        ),
                        label = { Text(label) }
                    )
                }
            }
            Spacer(Modifier.height(10.dp))
        }

        item(key = "home_table_hdr") {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(tableHeaderBrush)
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

        itemsIndexed(filteredForms, key = { _, f -> f.id }) { _, form ->
            Surface(
                modifier = Modifier.fillMaxWidth(),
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

        item(key = "home_table_footer") {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(bottomStart = 14.dp, bottomEnd = 14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Box(
                    modifier = Modifier.fillMaxWidth().padding(12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    OutlinedButton(
                        onClick = { onOpenSearch("") },
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, BrandBlue)
                    ) {
                        Text(
                            if (lang == AppLanguage.GU) "બધા $totalFormsCount ફોર્મ્સ જુઓ" else "View All $totalFormsCount Forms",
                            color = BrandBlue,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(Modifier.width(6.dp))
                        Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, tint = BrandBlue, modifier = Modifier.size(16.dp))
                    }
                }
            }
            Spacer(Modifier.height(12.dp))
        }

        item(key = "how_it_works") {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = stringResource(R.string.how_it_works),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = BrandBlue
                    )
                    Spacer(Modifier.height(6.dp))
                    val steps = if (lang == AppLanguage.GU) {
                        listOf(
                            "૧. સાચવેલ પ્રોફાઇલ એકવાર બનાવો (નામ, સરનામું, ફોટો).",
                            "૨. ફોર્મ પસંદ કરી 'ઓટો-ફિલ' વડે વિગતો ભરો.",
                            "૩. તૈયાર PDF પ્રિન્ટ કરી અરજદારની સહી કરીને રજૂ કરો."
                        )
                    } else {
                        listOf(
                            "1. Save your Applicant Profile once (name, address, photo).",
                            "2. Open any form and tap Auto-Fill to populate fields instantly.",
                            "3. Print the generated PDF and sign physically before submission."
                        )
                    }
                    steps.forEach {
                        Text(it, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(vertical = 2.dp))
                    }
                }
            }
        }
    }
}

@Composable
private fun StatPill(
    modifier: Modifier = Modifier,
    value: String,
    label: String,
    onClick: (() -> Unit)? = null
) {
    Surface(
        modifier = modifier,
        onClick = onClick ?: {},
        enabled = onClick != null,
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(
            modifier = Modifier.padding(vertical = 10.dp, horizontal = 6.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(value, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = BrandBlue)
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
        }
    }
}
