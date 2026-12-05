package com.example.gujaratforms.ui.screens

import android.net.Uri
import androidx.browser.customtabs.CustomTabsIntent
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.gujaratforms.R
import com.example.gujaratforms.data.AppLanguage
import com.example.gujaratforms.data.FormItem
import com.example.gujaratforms.data.bi

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FormDetailScreen(
    form: FormItem,
    lang: AppLanguage,
    isBookmarked: Boolean,
    hasOfflinePdf: Boolean,
    onBack: () -> Unit,
    onToggleBookmark: () -> Unit,
    onFillForm: () -> Unit,
    onViewBlankPdf: () -> Unit,
    onDownloadBlankPdf: () -> Unit
) {
    val context = LocalContext.current
    val docs = if (lang == AppLanguage.GU && form.requiredDocsGu.isNotEmpty()) form.requiredDocsGu else form.requiredDocsEn
    val checkedMap = remember(form.id) { mutableStateMapOf<Int, Boolean>() }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(bi(form.titleEn, form.titleGu, lang), maxLines = 1) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    IconButton(onClick = onToggleBookmark) {
                        Icon(
                            if (isBookmarked) Icons.Default.Bookmark else Icons.Default.BookmarkBorder,
                            contentDescription = "Bookmark"
                        )
                    }
                }
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                ElevatedCard(shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = bi(form.departmentEn, form.departmentGu, lang),
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = bi(form.titleEn, form.titleGu, lang),
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(Modifier.height(8.dp))
                        Text(
                            text = bi(form.summaryEn, form.summaryGu, lang),
                            style = MaterialTheme.typography.bodyMedium
                        )
                        Spacer(Modifier.height(10.dp))
                        Text(
                            text = bi(form.instructionsEn, form.instructionsGu, lang),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            if (docs.isNotEmpty()) {
                item {
                    ElevatedCard(shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = stringResource(R.string.required_docs),
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Spacer(Modifier.height(6.dp))
                            docs.forEachIndexed { idx, docName ->
                                val checked = checkedMap[idx] == true
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { checkedMap[idx] = !checked }
                                        .padding(vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Checkbox(checked = checked, onCheckedChange = { checkedMap[idx] = it })
                                    Spacer(Modifier.width(6.dp))
                                    Text(docName, style = MaterialTheme.typography.bodyMedium)
                                }
                            }
                        }
                    }
                }
            }

            item {
                Button(
                    onClick = onFillForm,
                    modifier = Modifier.fillMaxWidth().height(52.dp),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(Icons.Default.EditNote, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = if (lang == AppLanguage.GU) "એપમાં ફોર્મ ભરો અને PDF બનાવો" else "Fill Form in App & Create PDF",
                        style = MaterialTheme.typography.titleSmall
                    )
                }
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedButton(
                        onClick = if (hasOfflinePdf) onViewBlankPdf else onDownloadBlankPdf,
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(
                            if (hasOfflinePdf) Icons.Default.Visibility else Icons.Default.Download,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            if (hasOfflinePdf) stringResource(R.string.view_blank_pdf)
                            else stringResource(R.string.download_offline)
                        )
                    }

                    if (form.officialPortalUrl.isNotBlank()) {
                        OutlinedButton(
                            onClick = {
                                runCatching {
                                    CustomTabsIntent.Builder().build()
                                        .launchUrl(context, Uri.parse(form.officialPortalUrl))
                                }
                            },
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Default.OpenInNew, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(stringResource(R.string.open_official_portal))
                        }
                    }
                }
            }
        }
    }
}
