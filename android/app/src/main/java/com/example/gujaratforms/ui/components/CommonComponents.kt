package com.example.gujaratforms.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.gujaratforms.data.AppLanguage
import com.example.gujaratforms.data.FormSummary
import com.example.gujaratforms.data.bi
import com.example.gujaratforms.ui.theme.BrandBlue
import com.example.gujaratforms.ui.theme.BrandGreenCta
import com.example.gujaratforms.ui.theme.BrandOrange
import com.example.gujaratforms.ui.theme.BrandPeachHeader

@Composable
fun TopBrandHeader(
    lang: AppLanguage,
    onToggleLanguage: (AppLanguage) -> Unit
) {
    Surface(
        color = MaterialTheme.colorScheme.surface,
        shadowElevation = 2.dp
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Top))
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal))
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(BrandBlue),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.Description,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                    Spacer(Modifier.width(10.dp))
                    Column {
                        Text(
                            text = if (lang == AppLanguage.GU) "ગુજરાત ફોર્મ્સ" else "Gujarat Forms",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = if (lang == AppLanguage.GU) "સરળ | સુરક્ષિત | ઓફલાઇન PDF" else "Simple | Offline | Print-Ready PDF",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                // Instant EN / ગુ pill switch matching top bar utility
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Row(modifier = Modifier.padding(2.dp)) {
                        LanguagePill(
                            label = "EN",
                            selected = lang == AppLanguage.EN,
                            onClick = { onToggleLanguage(AppLanguage.EN) }
                        )
                        LanguagePill(
                            label = "ગુ",
                            selected = lang == AppLanguage.GU,
                            onClick = { onToggleLanguage(AppLanguage.GU) }
                        )
                    }
                }
            }

            // Orange/Saffron gradient ticker bar matching screenshot header accent
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.horizontalGradient(
                            listOf(BrandOrange, Color(0xFFF97316), BrandOrange)
                        )
                    )
                    .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal))
                    .padding(horizontal = 14.dp, vertical = 6.dp)
            ) {
                Text(
                    text = if (lang == AppLanguage.GU) {
                        "ઓનલાઇન/ઓફલાઇન માહિતી ભરો — સત્તાવાર PDF ફોર્મેટ તરત મેળવો અને પ્રિન્ટ કરો"
                    } else {
                        "Fill your details in-app — generate official print-ready PDFs offline"
                    },
                    style = MaterialTheme.typography.labelSmall,
                    color = Color.White,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

@Composable
private fun LanguagePill(label: String, selected: Boolean, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .background(if (selected) BrandBlue else Color.Transparent)
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 4.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = if (selected) Color.White else MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
fun OrangeTableCardContainer(
    lang: AppLanguage,
    content: @Composable ColumnScope.() -> Unit
) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        val headerBrush = remember {
            Brush.horizontalGradient(listOf(BrandPeachHeader, Color(0xFFFDBA74)))
        }
        Column {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(headerBrush)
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
            content()
        }
    }
}

@Composable
fun FormTableRow(
    form: FormSummary,
    lang: AppLanguage,
    isBookmarked: Boolean,
    onToggleBookmark: () -> Unit,
    onOpenDetail: () -> Unit,
    onCreatePdf: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onOpenDetail() }
            .padding(horizontal = 14.dp, vertical = 12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f).padding(end = 10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (form.badge != "none") {
                        BadgeChip(badge = form.badge)
                        Spacer(Modifier.width(6.dp))
                    }
                    if (form.isOfficialPdf) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(4.dp))
                                .background(Color(0xFFDBEAFE))
                                .padding(horizontal = 5.dp, vertical = 1.dp)
                        ) {
                            Text(
                                text = "GOV PDF",
                                color = BrandBlue,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
                if (form.badge != "none" || form.isOfficialPdf) {
                    Spacer(Modifier.height(4.dp))
                }
                Text(
                    text = bi(form.titleEn, form.titleGu, lang),
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(Modifier.height(3.dp))
                Text(
                    text = bi(form.summaryEn, form.summaryGu, lang),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }

            Column(horizontalAlignment = Alignment.End) {
                Button(
                    onClick = onCreatePdf,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = BrandGreenCta,
                        contentColor = Color.White
                    ),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.height(36.dp)
                ) {
                    Icon(Icons.Default.PictureAsPdf, contentDescription = null, modifier = Modifier.size(15.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(
                        text = if (lang == AppLanguage.GU) "Create PDF" else "Create PDF",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold
                    )
                }
                IconButton(onClick = onToggleBookmark, modifier = Modifier.size(30.dp)) {
                    Icon(
                        imageVector = if (isBookmarked) Icons.Default.Bookmark else Icons.Default.BookmarkBorder,
                        contentDescription = "Bookmark",
                        modifier = Modifier.size(18.dp),
                        tint = if (isBookmarked) BrandBlue else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
    HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.6f))
}

@Composable
fun FormCard(
    form: FormSummary,
    lang: AppLanguage,
    isBookmarked: Boolean,
    onToggleBookmark: () -> Unit,
    onOpenDetail: () -> Unit,
    onCreatePdf: () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onOpenDetail() },
        shape = RoundedCornerShape(14.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        FormTableRow(
            form = form,
            lang = lang,
            isBookmarked = isBookmarked,
            onToggleBookmark = onToggleBookmark,
            onOpenDetail = onOpenDetail,
            onCreatePdf = onCreatePdf
        )
    }
}

@Composable
fun BadgeChip(badge: String) {
    val (bg, fg, label) = when (badge.lowercase()) {
        "new" -> Triple(Color(0xFF16A34A), Color.White, "NEW")
        "updated" -> Triple(Color(0xFF15803D), Color.White, "UPDATED")
        "trending" -> Triple(Color(0xFF1D4ED8), Color.White, "TRENDING")
        "popular" -> Triple(Color(0xFF0F4EA3), Color.White, "POPULAR")
        "upcoming" -> Triple(Color(0xFF7E22CE), Color.White, "UPCOMING")
        "most used" -> Triple(Color(0xFF16A34A), Color.White, "MOST USED")
        "recommended" -> Triple(Color(0xFFEA580C), Color.White, "RECOMMENDED")
        else -> Triple(Color(0xFFE2E8F0), Color(0xFF334155), badge.uppercase())
    }
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(5.dp))
            .background(bg)
            .padding(horizontal = 6.dp, vertical = 2.dp)
    ) {
        Text(text = label, color = fg, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
    }
}
