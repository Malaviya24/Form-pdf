package com.example.gujaratforms.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.Landscape
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.gujaratforms.data.AppLanguage
import com.example.gujaratforms.data.ToolSpec
import com.example.gujaratforms.data.bi
import com.example.gujaratforms.ui.components.BadgeChip
import com.example.gujaratforms.ui.theme.BrandBlue
import com.example.gujaratforms.ui.theme.BrandGreenCta
import com.example.gujaratforms.ui.theme.BrandOrange

@Composable
fun ToolsScreen(
    tools: List<ToolSpec>,
    isLoadingTools: Boolean,
    onRefresh: () -> Unit,
    lang: AppLanguage,
    onOpenTool: (String) -> Unit
) {
    var query by remember { mutableStateOf("") }
    var selectedTag by remember { mutableStateOf("all") }

    val tags = listOf(
        "all" to (if (lang == AppLanguage.GU) "બધા ટૂલ્સ" else "All tools"),
        "pdf" to "PDF",
        "image" to (if (lang == AppLanguage.GU) "ફોટો / ઈમેજ" else "Image"),
        "land" to (if (lang == AppLanguage.GU) "જમીન / ડ્યુટી" else "Land & Duty"),
        "calculator" to (if (lang == AppLanguage.GU) "કેલ્ક્યુલેટર" else "Calculators")
    )

    val filtered = remember(tools, query, selectedTag) {
        tools.filter { t ->
            val tagOk = selectedTag == "all" || t.categoryTag == selectedTag
            val q = query.trim().lowercase()
            val qOk = q.isEmpty() ||
                t.titleEn.lowercase().contains(q) ||
                t.titleGu.contains(query.trim()) ||
                t.descriptionEn.lowercase().contains(q) ||
                t.descriptionGu.contains(query.trim())
            tagOk && qOk
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = if (lang == AppLanguage.GU) "ટૂલ્સ" else "Tools",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(Modifier.width(8.dp))
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFFDBEAFE))
                        .padding(horizontal = 8.dp, vertical = 3.dp)
                ) {
                    Text(
                        text = "${filtered.size} tools",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = BrandBlue,
                        maxLines = 1
                    )
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onRefresh, enabled = !isLoadingTools, modifier = Modifier.size(34.dp)) {
                    Icon(Icons.Default.Build, contentDescription = null, modifier = Modifier.size(16.dp), tint = BrandBlue)
                }
                TextButton(onClick = { query = ""; selectedTag = "all" }) {
                    Text(
                        text = if (lang == AppLanguage.GU) "રીસેટ" else "Reset",
                        color = BrandOrange,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            placeholder = { Text(if (lang == AppLanguage.GU) "ટૂલ્સ શોધો..." else "Search tools...") },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
            trailingIcon = {
                if (query.isNotEmpty()) {
                    IconButton(onClick = { query = "" }) {
                        Icon(Icons.Default.Close, contentDescription = "Clear")
                    }
                }
            },
            singleLine = true,
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = MaterialTheme.colorScheme.surface,
                unfocusedContainerColor = MaterialTheme.colorScheme.surface
            ),
            shape = RoundedCornerShape(10.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp)
        )

        Spacer(Modifier.height(8.dp))

        LazyRow(
            contentPadding = PaddingValues(horizontal = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(tags) { (k, label) ->
                FilterChip(
                    selected = selectedTag == k,
                    onClick = { selectedTag = k },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = BrandBlue,
                        selectedLabelColor = Color.White
                    ),
                    label = { Text(label, maxLines = 1) }
                )
            }
        }

        Spacer(Modifier.height(6.dp))

        if (isLoadingTools && tools.isEmpty()) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    CircularProgressIndicator(color = BrandBlue)
                    Text(
                        text = if (lang == AppLanguage.GU) "ટૂલ્સ લોડ થઈ રહ્યા છે..." else "Loading tools...",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(filtered, key = { it.slug }) { tool ->
                    val icon = when (tool.categoryTag) {
                        "pdf" -> Icons.Default.PictureAsPdf
                        "image" -> Icons.Default.Image
                        "land" -> Icons.Default.Landscape
                        "calculator" -> Icons.Default.Calculate
                        else -> Icons.Default.Build
                    }
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onOpenTool(tool.slug) },
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(RoundedCornerShape(9.dp))
                                    .background(Color(0xFFFFEDD5)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(icon, contentDescription = null, tint = BrandOrange, modifier = Modifier.size(20.dp))
                            }
                            Box(modifier = Modifier.weight(1f)) {
                                BadgeChip(badge = tool.badge)
                            }
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(6.dp))
                                    .background(Color(0xFFDCFCE7))
                                    .padding(horizontal = 8.dp, vertical = 3.dp)
                            ) {
                                Text(
                                    text = if (lang == AppLanguage.GU) "ફ્રી ટૂલ" else "Free tool",
                                    color = Color(0xFF166534),
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1
                                )
                            }
                        }

                        Text(
                            text = bi(tool.titleEn, tool.titleGu, lang),
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )

                        Text(
                            text = bi(tool.descriptionEn, tool.descriptionGu, lang),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End
                        ) {
                            Button(
                                onClick = { onOpenTool(tool.slug) },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = BrandGreenCta,
                                    contentColor = Color.White
                                ),
                                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                                shape = RoundedCornerShape(8.dp),
                                modifier = Modifier.defaultMinSize(minHeight = 38.dp)
                            ) {
                                Text(
                                    text = if (lang == AppLanguage.GU) "ટૂલ વાપરો" else "Use tool",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1
                                )
                                Spacer(Modifier.width(6.dp))
                                Icon(
                                    Icons.AutoMirrored.Filled.ArrowForward,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
}
