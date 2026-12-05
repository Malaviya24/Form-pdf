package com.example.gujaratforms.ui.screens

import android.net.Uri
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.example.gujaratforms.R
import com.example.gujaratforms.data.*
import com.example.gujaratforms.pdf.FormLogic
import com.example.gujaratforms.pdf.PdfEngine
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FormFillerScreen(
    form: FormItem,
    lang: AppLanguage,
    profiles: List<ApplicantProfile>,
    initialDraft: FormDraft?,
    blankPdfProvider: suspend () -> File?,
    onSaveDraft: (FormDraft) -> Long,
    onPdfGenerated: (File) -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var draftId by remember(form.id) { mutableStateOf(initialDraft?.id ?: 0L) }
    val values = remember(form.id) {
        mutableStateMapOf<String, String>().apply {
            initialDraft?.values?.let { putAll(it) }
        }
    }
    var showProfileDialog by remember { mutableStateOf(false) }
    var activePhotoKey by remember { mutableStateOf<String?>(null) }
    var generating by remember { mutableStateOf(false) }
    var validationError by remember { mutableStateOf<String?>(null) }

    val photoPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? ->
        val key = activePhotoKey ?: return@rememberLauncherForActivityResult
        if (uri != null) {
            scope.launch(Dispatchers.IO) {
                val dir = File(context.filesDir, "profiles_media").apply { mkdirs() }
                val dst = File(dir, "photo_${System.currentTimeMillis()}.jpg")
                context.contentResolver.openInputStream(uri)?.use { inp ->
                    FileOutputStream(dst).use { out -> inp.copyTo(out) }
                }
                withContext(Dispatchers.Main) {
                    values[key] = dst.absolutePath
                    draftId = onSaveDraft(
                        FormDraft(
                            id = draftId,
                            formId = form.id,
                            formTitleEn = form.titleEn,
                            formTitleGu = form.titleGu,
                            values = values.toMap()
                        )
                    )
                }
            }
        }
    }

    // Group fields by section
    val sections = remember(form.fields) {
        form.fields.groupBy { it.sectionId }
    }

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
                    if (profiles.isNotEmpty()) {
                        TextButton(onClick = { showProfileDialog = true }) {
                            Icon(Icons.Default.Person, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(4.dp))
                            Text(if (lang == AppLanguage.GU) "ઓટો-ફિલ" else "Auto-Fill")
                        }
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .consumeWindowInsets(padding)
                .imePadding()
        ) {
            if (profiles.isNotEmpty()) {
                Surface(
                    color = MaterialTheme.colorScheme.primaryContainer,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = if (lang == AppLanguage.GU) "સાચવેલી પ્રોફાઇલથી વિગતો આપમેળે ભરો" else "Fill details from saved profile in 1 tap",
                            style = MaterialTheme.typography.labelMedium,
                            modifier = Modifier.weight(1f)
                        )
                        FilledTonalButton(onClick = { showProfileDialog = true }) {
                            Text(stringResource(R.string.auto_fill_profile), style = MaterialTheme.typography.labelSmall)
                        }
                    }
                }
            }

            LazyColumn(
                modifier = Modifier.weight(1f),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                sections.forEach { (_, sectionFields) ->
                    val first = sectionFields.first()
                    item(key = "sec_${first.sectionId}") {
                        Text(
                            text = bi(first.sectionTitleEn, first.sectionTitleGu, lang),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.padding(top = 6.dp)
                        )
                    }
                    items(sectionFields, key = { it.fieldKey }) { field ->
                        val label = bi(field.labelEn, field.labelGu, lang) + if (field.isRequired) " *" else ""
                        val placeholder = bi(field.placeholderEn, field.placeholderGu, lang)
                        val currentVal = values[field.fieldKey].orEmpty()

                        when (field.fieldType) {
                            "photo" -> {
                                OutlinedCard(modifier = Modifier.fillMaxWidth()) {
                                    Row(
                                        modifier = Modifier.padding(12.dp).fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(label, style = MaterialTheme.typography.labelLarge)
                                            Text(
                                                if (currentVal.isNotBlank()) "✓ Attached" else "Optional passport photo",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                        Button(onClick = {
                                            activePhotoKey = field.fieldKey
                                            photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                                        }) {
                                            Icon(Icons.Default.PhotoCamera, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(Modifier.width(6.dp))
                                            Text(if (lang == AppLanguage.GU) "ફોટો પસંદ કરો" else "Pick Photo")
                                        }
                                    }
                                }
                            }
                            "signature" -> { /* Users sign physically after printing the form */ }
                            "checkbox" -> {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Checkbox(
                                        checked = currentVal == "true",
                                        onCheckedChange = {
                                            values[field.fieldKey] = it.toString()
                                            draftId = onSaveDraft(FormDraft(draftId, form.id, form.titleEn, form.titleGu, values.toMap()))
                                        }
                                    )
                                    Text(label)
                                }
                            }
                            else -> {
                                val isMultiline = field.fieldType == "multiline"
                                OutlinedTextField(
                                    value = currentVal,
                                    onValueChange = { newVal ->
                                        values[field.fieldKey] = newVal
                                        draftId = onSaveDraft(
                                            FormDraft(draftId, form.id, form.titleEn, form.titleGu, values.toMap())
                                        )
                                    },
                                    label = { Text(label) },
                                    placeholder = { if (placeholder.isNotBlank()) Text(placeholder) },
                                    singleLine = !isMultiline,
                                    minLines = if (isMultiline) 3 else 1,
                                    keyboardOptions = KeyboardOptions(
                                        keyboardType = if (field.fieldType == "number") KeyboardType.Number else KeyboardType.Text
                                    ),
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                        }
                    }
                }

                if (validationError != null) {
                    item {
                        Text(
                            text = validationError!!,
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                }
            }

            Surface(tonalElevation = 3.dp, modifier = Modifier.fillMaxWidth()) {
                Button(
                    enabled = !generating,
                    onClick = {
                        val missing = form.fields.firstOrNull { it.isRequired && values[it.fieldKey].isNullOrBlank() }
                        if (missing != null) {
                            validationError = (if (lang == AppLanguage.GU) "કૃપા કરીને જરૂરી વિગત ભરો: " else "Please fill required field: ") +
                                bi(missing.labelEn, missing.labelGu, lang)
                            return@Button
                        }
                        validationError = null
                        generating = true
                        scope.launch {
                            val result = runCatching {
                                val blank = blankPdfProvider()
                                withContext(Dispatchers.IO) {
                                    PdfEngine.generateFilledPdf(context, form, values.toMap(), lang, blank)
                                }
                            }
                            generating = false
                            result.onSuccess { pdfFile ->
                                draftId = onSaveDraft(
                                    FormDraft(
                                        id = draftId,
                                        formId = form.id,
                                        formTitleEn = form.titleEn,
                                        formTitleGu = form.titleGu,
                                        values = values.toMap(),
                                        generatedPdfPath = pdfFile.absolutePath,
                                        status = "completed"
                                    )
                                )
                                onPdfGenerated(pdfFile)
                            }.onFailure { err ->
                                Toast.makeText(context, "PDF Error: ${err.message}", Toast.LENGTH_LONG).show()
                            }
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp)
                        .height(52.dp),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    if (generating) {
                        CircularProgressIndicator(modifier = Modifier.size(20.dp), strokeWidth = 2.dp, color = MaterialTheme.colorScheme.onPrimary)
                        Spacer(Modifier.width(8.dp))
                    } else {
                        Icon(Icons.Default.PictureAsPdf, contentDescription = null)
                        Spacer(Modifier.width(8.dp))
                    }
                    Text(stringResource(R.string.generate_pdf))
                }
            }
        }
    }

    if (showProfileDialog) {
        AlertDialog(
            onDismissRequest = { showProfileDialog = false },
            title = { Text(stringResource(R.string.auto_fill_profile)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    profiles.forEach { prof ->
                        OutlinedCard(
                            onClick = {
                                val merged = FormLogic.applyProfileBindings(form.fields, values.toMap(), prof)
                                values.putAll(merged)
                                draftId = onSaveDraft(
                                    FormDraft(draftId, form.id, form.titleEn, form.titleGu, values.toMap())
                                )
                                showProfileDialog = false
                                Toast.makeText(context, "Auto-filled from ${prof.profileName}", Toast.LENGTH_SHORT).show()
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(prof.profileName, fontWeight = FontWeight.Bold)
                                Text("${prof.fullName} • ${prof.village}", style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showProfileDialog = false }) {
                    Text(if (lang == AppLanguage.GU) "બંધ કરો" else "Close")
                }
            }
        )
    }
}
