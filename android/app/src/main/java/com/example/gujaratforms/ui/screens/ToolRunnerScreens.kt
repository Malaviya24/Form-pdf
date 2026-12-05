package com.example.gujaratforms.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.provider.OpenableColumns
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.gujaratforms.data.AppLanguage
import com.example.gujaratforms.data.ToolSpec
import com.example.gujaratforms.data.bi
import com.example.gujaratforms.pdf.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ToolRunnerScreen(
    tool: ToolSpec,
    lang: AppLanguage,
    onOpenPdf: (File) -> Unit,
    onBack: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = bi(tool.titleEn, tool.titleGu, lang),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .consumeWindowInsets(padding)
                .imePadding()
        ) {
            when (tool.slug) {
                "area-unit-converter" -> AreaConverterTool(lang)
                "market-value-stamp-duty" -> MarketValueStampDutyTool(lang)
                "mortgage-stamp-duty" -> MortgageStampDutyTool(lang)
                "open-land-stamp-duty" -> OpenLandStampDutyTool(lang)
                "cash-denomination-calculator" -> CashDenominationTool(lang)
                "qr-code-generator" -> QrGeneratorTool(lang)
                "all-in-one-calculator" -> AllInOneCalcTool(lang)
                "family-tree-maker" -> FamilyTreeTool(lang, onOpenPdf)
                "images-to-pdf" -> ImagesToPdfTool(lang, onOpenPdf)
                "pdf-merge" -> PdfMergeTool(lang, onOpenPdf)
                "pdf-page-organizer" -> PdfPageOrganizerTool(lang, onOpenPdf)
                "compress-pdf" -> CompressPdfTool(lang, onOpenPdf)
                "reduce-image-size" -> ImageReducerTool(lang)
                "passport-photo-maker" -> PassportPhotoTool(lang, onOpenPdf)
                "signature-resizer" -> SignatureResizerTool(lang)
                else -> ImageReducerTool(lang)
            }
        }
    }
}

private fun queryDisplayName(context: Context, uri: Uri): String {
    runCatching {
        context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
            if (c.moveToFirst()) return c.getString(0) ?: uri.lastPathSegment.orEmpty()
        }
    }
    return uri.lastPathSegment?.substringAfterLast('/') ?: "file"
}

private fun formatFileSize(bytes: Long): String {
    return if (bytes >= 1024 * 1024) {
        String.format(Locale.US, "%.2f MB", bytes / (1024.0 * 1024.0))
    } else {
        "${(bytes / 1024.0).toInt().coerceAtLeast(1)} KB"
    }
}

@Composable
private fun ImageResultCard(file: File, extraInfo: String? = null) {
    val context = LocalContext.current
    val preview = remember(file.absolutePath, file.lastModified()) {
        runCatching { BitmapFactory.decodeFile(file.absolutePath) }.getOrNull()
    }
    DisposableEffect(preview) {
        onDispose { preview?.recycle() }
    }
    ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            preview?.let { bmp ->
                Image(
                    bitmap = bmp.asImageBitmap(),
                    contentDescription = file.name,
                    contentScale = ContentScale.Fit,
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 220.dp)
                )
            }
            Text(
                text = "${file.name} (${formatFileSize(file.length())})",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold
            )
            if (!extraInfo.isNullOrBlank()) {
                Text(extraInfo, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(
                    onClick = {
                        runCatching { PdfEngine.saveFileToDownloads(context, file, "image/jpeg") }
                            .onSuccess { Toast.makeText(context, "Saved: $it", Toast.LENGTH_LONG).show() }
                            .onFailure { Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_SHORT).show() }
                    },
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.Download, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Save", maxLines = 1)
                }
                Button(
                    onClick = { PdfEngine.shareFile(context, file, "image/jpeg") },
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Share", maxLines = 1)
                }
            }
        }
    }
}

// 1. Area Unit Converter
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun AreaConverterTool(lang: AppLanguage) {
    var inputText by remember { mutableStateOf("1") }
    var fromUnit by remember { mutableStateOf(AreaConverter.Unit.VIGHA) }
    var vighaGuntha by remember { mutableIntStateOf(16) }
    val valNum = inputText.toDoubleOrNull() ?: 0.0
    val converted = remember(valNum, fromUnit, vighaGuntha) {
        AreaConverter.convertAll(valNum, fromUnit, vighaGuntha)
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            OutlinedTextField(
                value = inputText,
                onValueChange = { inputText = it },
                label = { Text(if (lang == AppLanguage.GU) "જમીનનું માપ દાખલ કરો" else "Enter Area Value") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }
        item {
            Text(
                text = if (lang == AppLanguage.GU) "એકમ પસંદ કરો:" else "Convert From Unit:",
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(Modifier.height(6.dp))
            FlowRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                AreaConverter.Unit.entries.forEach { u ->
                    FilterChip(
                        selected = fromUnit == u,
                        onClick = { fromUnit = u },
                        label = { Text(if (lang == AppLanguage.GU) u.labelGu else u.labelEn, maxLines = 1) }
                    )
                }
            }
        }
        item {
            FlowRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                FilterChip(
                    selected = vighaGuntha == 16,
                    onClick = { vighaGuntha = 16 },
                    label = { Text("1 Vigha = 16 Guntha (Standard)") }
                )
                FilterChip(
                    selected = vighaGuntha == 24,
                    onClick = { vighaGuntha = 24 },
                    label = { Text("1 Vigha = 24 Guntha (Charotar)") }
                )
            }
        }
        AreaConverter.Unit.entries.forEach { u ->
            item(key = u.name) {
                ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(10.dp)) {
                    Row(
                        modifier = Modifier.padding(14.dp).fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (u == AreaConverter.Unit.VIGHA) {
                                if (lang == AppLanguage.GU) "વીઘા ($vighaGuntha ગુંઠા)" else "Vigha ($vighaGuntha Guntha)"
                            } else if (lang == AppLanguage.GU) u.labelGu else u.labelEn,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.weight(1f)
                        )
                        Text(String.format(Locale.US, "%.4f", converted[u] ?: 0.0), fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

// 2. Market Value & Stamp Duty
@Composable
private fun MarketValueStampDutyTool(lang: AppLanguage) {
    var useAreaRate by remember { mutableStateOf(false) }
    var amountText by remember { mutableStateOf("2500000") }
    var areaSqMText by remember { mutableStateOf("100") }
    var ratePerSqMText by remember { mutableStateOf("25000") }
    var femaleOwner by remember { mutableStateOf(false) }

    val marketValue = if (useAreaRate) {
        (areaSqMText.toDoubleOrNull() ?: 0.0) * (ratePerSqMText.toDoubleOrNull() ?: 0.0)
    } else {
        amountText.toDoubleOrNull() ?: 0.0
    }
    val est = StampDutyCalculator.estimatePropertyDuty(marketValue, femaleOwner)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Switch(checked = useAreaRate, onCheckedChange = { useAreaRate = it })
            Spacer(Modifier.width(10.dp))
            Text(if (lang == AppLanguage.GU) "ક્ષેત્રફળ × જંત્રી દર થી ગણતરી કરો" else "Calculate from Area × Jantri Rate")
        }
        if (useAreaRate) {
            OutlinedTextField(
                value = areaSqMText,
                onValueChange = { areaSqMText = it },
                label = { Text("Built-up / Plot Area (Sq. Meter)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = ratePerSqMText,
                onValueChange = { ratePerSqMText = it },
                label = { Text("Jantri / Market Rate (₹ per Sq. Meter)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                modifier = Modifier.fillMaxWidth()
            )
        } else {
            OutlinedTextField(
                value = amountText,
                onValueChange = { amountText = it },
                label = { Text("Property / Sale Deed Value (₹)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth()
            )
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Checkbox(checked = femaleOwner, onCheckedChange = { femaleOwner = it })
            Text(if (lang == AppLanguage.GU) "મહિલા નામે દસ્તાવેજ (રજીસ્ટ્રેશન ફી માફી)" else "Female Sole Owner (Reg. Fee Waiver)")
        }
        ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Market Value: ₹${String.format(Locale.US, "%,.0f", marketValue)}", fontWeight = FontWeight.SemiBold)
                Text("Stamp Duty (4.9%): ₹${String.format(Locale.US, "%,.0f", est.stampDuty)}")
                Text("Registration Fee (${if (femaleOwner) "0% Waiver" else "1%"}): ₹${String.format(Locale.US, "%,.0f", est.registrationFee)}")
                HorizontalDivider()
                Text("Total Payable Estimate: ₹${String.format(Locale.US, "%,.0f", est.totalPayable)}", fontWeight = FontWeight.Bold)
                Text(
                    "Note: Indicative Gujarat estimate only. Confirm final Jantri slab at Sub-Registrar office.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

// 3. Mortgage Stamp Duty
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun MortgageStampDutyTool(lang: AppLanguage) {
    var loanText by remember { mutableStateOf("1500000") }
    var ratePct by remember { mutableDoubleStateOf(0.25) }
    val loan = loanText.toDoubleOrNull() ?: 0.0
    val duty = StampDutyCalculator.estimateMortgageDuty(loan, ratePct)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        OutlinedTextField(
            value = loanText,
            onValueChange = { loanText = it },
            label = { Text(if (lang == AppLanguage.GU) "લોન / ગીરો રકમ (₹)" else "Loan / Mortgage Amount (₹)") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.fillMaxWidth()
        )
        Text("Mortgage Deed Type:", fontWeight = FontWeight.SemiBold)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(
                selected = ratePct == 0.25,
                onClick = { ratePct = 0.25 },
                label = { Text("Equitable / Title Deed (0.25%)") }
            )
            FilterChip(
                selected = ratePct == 0.50,
                onClick = { ratePct = 0.50 },
                label = { Text("Simple / Registered (0.50%)") }
            )
        }
        ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Loan Amount: ₹${String.format(Locale.US, "%,.0f", loan)}")
                Text("Applied Rate: $ratePct% (min ₹100)")
                HorizontalDivider()
                Text(
                    "Estimated Mortgage Stamp Duty: ₹${String.format(Locale.US, "%,.0f", duty)}",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

// 4. Agricultural / Open Land Stamp Duty
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun OpenLandStampDutyTool(lang: AppLanguage) {
    var isAgri by remember { mutableStateOf(true) }
    var useAreaCalc by remember { mutableStateOf(true) }
    var areaText by remember { mutableStateOf("2500") }
    var jantriRateText by remember { mutableStateOf("1200") }
    var directValText by remember { mutableStateOf("3000000") }
    var femaleOwner by remember { mutableStateOf(false) }

    val marketValue = if (useAreaCalc) {
        (areaText.toDoubleOrNull() ?: 0.0) * (jantriRateText.toDoubleOrNull() ?: 0.0)
    } else {
        directValText.toDoubleOrNull() ?: 0.0
    }
    val est = StampDutyCalculator.estimateOpenLandDuty(marketValue, isAgri, femaleOwner)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(
                selected = isAgri,
                onClick = { isAgri = true },
                label = { Text(if (lang == AppLanguage.GU) "ખેતીની જમીન (Agricultural)" else "Agricultural Land") }
            )
            FilterChip(
                selected = !isAgri,
                onClick = { isAgri = false },
                label = { Text(if (lang == AppLanguage.GU) "બિન-ખેતી ખુલ્લો પ્લોટ (NA)" else "NA Open Land") }
            )
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Switch(checked = useAreaCalc, onCheckedChange = { useAreaCalc = it })
            Spacer(Modifier.width(10.dp))
            Text("Calculate from Area (Sq.M) × Jantri Rate")
        }
        if (useAreaCalc) {
            OutlinedTextField(
                value = areaText,
                onValueChange = { areaText = it },
                label = { Text("Land Area (Sq. Meter)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = jantriRateText,
                onValueChange = { jantriRateText = it },
                label = { Text(if (isAgri) "Agri Jantri Rate (₹/Sq.M)" else "NA Open Land Jantri Rate (₹/Sq.M)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                modifier = Modifier.fillMaxWidth()
            )
        } else {
            OutlinedTextField(
                value = directValText,
                onValueChange = { directValText = it },
                label = { Text("Declared / Jantri Land Value (₹)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.fillMaxWidth()
            )
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Checkbox(checked = femaleOwner, onCheckedChange = { femaleOwner = it })
            Text(if (lang == AppLanguage.GU) "મહિલા નામે ખરીદી (રજીસ્ટ્રેશન ફી માફી)" else "Female Sole Purchaser (Reg. Fee Waiver)")
        }
        ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Land Type: ${if (isAgri) "Agricultural Land" else "NA Open Plot"}")
                Text("Computed Jantri Value: ₹${String.format(Locale.US, "%,.0f", marketValue)}", fontWeight = FontWeight.SemiBold)
                Text("Stamp Duty (4.9%): ₹${String.format(Locale.US, "%,.0f", est.stampDuty)}")
                Text("Registration Fee: ₹${String.format(Locale.US, "%,.0f", est.registrationFee)}")
                HorizontalDivider()
                Text("Total Payable: ₹${String.format(Locale.US, "%,.0f", est.totalPayable)}", fontWeight = FontWeight.Bold)
            }
        }
    }
}

// 5. Cash Denomination Calculator
@Composable
private fun CashDenominationTool(lang: AppLanguage) {
    val context = LocalContext.current
    val counts = remember { mutableStateMapOf<Int, String>() }
    val intMap = CashDenominationCalculator.denominations.associateWith { counts[it]?.toIntOrNull() ?: 0 }
    val total = CashDenominationCalculator.calculateTotal(intMap)
    val totalNotes = CashDenominationCalculator.totalPieces(intMap)
    val words = remember(total) { CashDenominationCalculator.amountToWordsEn(total) }

    Column(modifier = Modifier.fillMaxSize()) {
        Surface(color = MaterialTheme.colorScheme.primaryContainer, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (lang == AppLanguage.GU) "કુલ રકમ: ₹$total" else "Total Cash: ₹$total",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.weight(1f)
                    )
                    TextButton(onClick = { counts.clear() }) { Text("Reset") }
                    TextButton(onClick = {
                        val summary = buildString {
                            appendLine("Cash Tally Summary:")
                            CashDenominationCalculator.denominations.forEach { d ->
                                val q = intMap[d] ?: 0
                                if (q > 0) appendLine("₹$d × $q = ₹${d * q}")
                            }
                            appendLine("Total Pieces: $totalNotes")
                            appendLine("Grand Total: ₹$total ($words)")
                        }
                        val cb = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                        cb.setPrimaryClip(ClipData.newPlainText("Cash Tally", summary))
                        Toast.makeText(context, "Copied tally", Toast.LENGTH_SHORT).show()
                    }) { Text("Copy") }
                }
                Text(
                    text = "$totalNotes notes/coins  •  $words",
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.Medium
                )
            }
        }
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            CashDenominationCalculator.denominations.forEach { d ->
                item(key = d) {
                    val qty = counts[d]?.toIntOrNull() ?: 0
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text("₹$d", modifier = Modifier.width(48.dp), fontWeight = FontWeight.Bold)
                        IconButton(
                            onClick = { counts[d] = (qty - 1).coerceAtLeast(0).let { if (it == 0) "" else it.toString() } },
                            modifier = Modifier.size(36.dp)
                        ) {
                            Icon(Icons.Default.Remove, contentDescription = "Minus")
                        }
                        OutlinedTextField(
                            value = counts[d].orEmpty(),
                            onValueChange = { counts[d] = it.filter { ch -> ch.isDigit() }.take(6) },
                            singleLine = true,
                            placeholder = { Text("0") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f)
                        )
                        IconButton(
                            onClick = { counts[d] = (qty + 1).toString() },
                            modifier = Modifier.size(36.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = "Plus")
                        }
                        Text(
                            text = "₹${d * qty}",
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.widthIn(min = 72.dp),
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

// 6. QR Code Generator
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun QrGeneratorTool(lang: AppLanguage) {
    val context = LocalContext.current
    var text by remember { mutableStateOf("https://gujaratforms.com/") }
    val qrBitmap = remember(text) {
        runCatching { PdfEngine.generateQrBitmap(text, 560) }.getOrNull()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        FlowRow(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            AssistChip(onClick = { text = "https://" }, label = { Text("Website URL") })
            AssistChip(onClick = { text = "tel:+91" }, label = { Text("Phone Call") })
            AssistChip(onClick = { text = "upi://pay?pa=name@upi&pn=Name&cu=INR" }, label = { Text("UPI Pay") })
            AssistChip(onClick = { text = "" }, label = { Text("Clear") })
        }
        OutlinedTextField(
            value = text,
            onValueChange = { text = it },
            label = { Text(if (lang == AppLanguage.GU) "URL, ફોન નંબર કે લખાણ" else "URL, Phone, UPI, or Text") },
            modifier = Modifier.fillMaxWidth()
        )
        qrBitmap?.let { bmp ->
            ElevatedCard(shape = RoundedCornerShape(14.dp)) {
                Image(
                    bitmap = bmp.asImageBitmap(),
                    contentDescription = "QR",
                    modifier = Modifier.padding(12.dp).size(220.dp)
                )
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(
                    onClick = {
                        val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "qr_${System.currentTimeMillis()}.png")
                        FileOutputStream(out).use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
                        runCatching { PdfEngine.saveFileToDownloads(context, out, "image/png") }
                            .onSuccess { Toast.makeText(context, "Saved: $it", Toast.LENGTH_LONG).show() }
                            .onFailure { Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_SHORT).show() }
                    },
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.Download, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Save PNG", maxLines = 1)
                }
                Button(
                    onClick = {
                        val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "qr_${System.currentTimeMillis()}.png")
                        FileOutputStream(out).use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
                        PdfEngine.shareFile(context, out, "image/png")
                    },
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(if (lang == AppLanguage.GU) "શેર કરો" else "Share PNG", maxLines = 1)
                }
            }
        }
    }
}

// 7. All-in-One Calculator (Age, EMI, SIP, BMI)
@Composable
private fun AllInOneCalcTool(lang: AppLanguage) {
    var tab by remember { mutableIntStateOf(0) }
    val tabs = listOf("Age", "EMI", "SIP", "BMI")

    val todayStr = remember { SimpleDateFormat("dd/MM/yyyy", Locale.US).format(Date()) }
    var dobText by remember { mutableStateOf("15/08/1995") }
    var asOfText by remember { mutableStateOf(todayStr) }

    var emiPrincipal by remember { mutableStateOf("500000") }
    var emiRate by remember { mutableStateOf("9.0") }
    var emiMonths by remember { mutableStateOf("60") }

    var sipMonthly by remember { mutableStateOf("5000") }
    var sipRate by remember { mutableStateOf("12.0") }
    var sipYears by remember { mutableStateOf("10") }

    var weightKg by remember { mutableStateOf("68") }
    var heightCm by remember { mutableStateOf("170") }

    Column(modifier = Modifier.fillMaxSize()) {
        TabRow(selectedTabIndex = tab) {
            tabs.forEachIndexed { idx, t ->
                Tab(selected = tab == idx, onClick = { tab = idx }, text = { Text(t, maxLines = 1) })
            }
        }
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            when (tab) {
                0 -> {
                    OutlinedTextField(
                        value = dobText,
                        onValueChange = { dobText = it },
                        label = { Text(if (lang == AppLanguage.GU) "જન્મ તારીખ (DD/MM/YYYY)" else "Date of Birth (DD/MM/YYYY)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = asOfText,
                        onValueChange = { asOfText = it },
                        label = { Text(if (lang == AppLanguage.GU) "આજની તારીખ (DD/MM/YYYY)" else "Age as of Date (DD/MM/YYYY)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    val age = FinanceCalculators.calculateAge(dobText, asOfText)
                    ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (age != null) {
                                Text(
                                    "${age.years} Years, ${age.months} Months, ${age.days} Days",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                Text("Total Days Lived: ${age.totalDays}")
                                Text("Next Birthday in: ${age.daysToNextBirthday} days")
                            } else {
                                Text("Enter valid dates in DD/MM/YYYY format.", color = MaterialTheme.colorScheme.error)
                            }
                        }
                    }
                }
                1 -> {
                    OutlinedTextField(emiPrincipal, { emiPrincipal = it }, label = { Text("Loan Principal (₹)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(emiRate, { emiRate = it }, label = { Text("Interest Rate (% p.a.)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(emiMonths, { emiMonths = it }, label = { Text("Tenure (Months)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.fillMaxWidth())
                    val pVal = emiPrincipal.toDoubleOrNull() ?: 0.0
                    val monthsVal = emiMonths.toIntOrNull() ?: 0
                    val emi = FinanceCalculators.calculateEmi(pVal, emiRate.toDoubleOrNull() ?: 0.0, monthsVal)
                    val totalPay = emi * monthsVal
                    val totalInterest = (totalPay - pVal).coerceAtLeast(0.0)
                    ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Monthly EMI: ₹${String.format(Locale.US, "%,.2f", emi)}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            Text("Total Interest: ₹${String.format(Locale.US, "%,.0f", totalInterest)}")
                            Text("Total Payment: ₹${String.format(Locale.US, "%,.0f", totalPay)}")
                        }
                    }
                }
                2 -> {
                    OutlinedTextField(sipMonthly, { sipMonthly = it }, label = { Text("Monthly SIP (₹)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(sipRate, { sipRate = it }, label = { Text("Expected Return (% p.a.)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(sipYears, { sipYears = it }, label = { Text("Years") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.fillMaxWidth())
                    val mVal = sipMonthly.toDoubleOrNull() ?: 0.0
                    val yVal = sipYears.toIntOrNull() ?: 0
                    val invested = mVal * yVal * 12
                    val fv = FinanceCalculators.calculateSipFutureValue(mVal, sipRate.toDoubleOrNull() ?: 0.0, yVal)
                    ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Maturity Value: ₹${String.format(Locale.US, "%,.0f", fv)}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            Text("Invested Amount: ₹${String.format(Locale.US, "%,.0f", invested)}")
                            Text("Estimated Gain: ₹${String.format(Locale.US, "%,.0f", (fv - invested).coerceAtLeast(0.0))}")
                        }
                    }
                }
                else -> {
                    OutlinedTextField(weightKg, { weightKg = it }, label = { Text("Weight (kg)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(heightCm, { heightCm = it }, label = { Text("Height (cm)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), modifier = Modifier.fillMaxWidth())
                    val bmi = FinanceCalculators.calculateBmi(weightKg.toDoubleOrNull() ?: 0.0, heightCm.toDoubleOrNull() ?: 0.0)
                    ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("BMI: ${String.format(Locale.US, "%.1f", bmi)}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            Text("Category: ${FinanceCalculators.bmiCategory(bmi)}")
                        }
                    }
                }
            }
        }
    }
}

// 8. Family Tree Maker (Pedhinamu)
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun FamilyTreeTool(lang: AppLanguage, onOpenPdf: (File) -> Unit) {
    val context = LocalContext.current
    var headName by remember { mutableStateOf("") }
    var villageTaluka by remember { mutableStateOf("") }
    val members = remember {
        mutableStateListOf(
            PdfEngine.FamilyMember("", "Son / પુત્ર", "", true)
        )
    }
    val relationChoices = listOf(
        "Wife / પત્ની", "Husband / પતિ", "Son / પુત્ર", "Daughter / પુત્રી",
        "Grandson / પૌત્ર", "Granddaughter / પૌત્રી"
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            OutlinedTextField(
                value = headName,
                onValueChange = { headName = it },
                label = { Text(if (lang == AppLanguage.GU) "મૂળ ખાતેદારનું નામ" else "Head of Family Name") },
                modifier = Modifier.fillMaxWidth()
            )
        }
        item {
            OutlinedTextField(
                value = villageTaluka,
                onValueChange = { villageTaluka = it },
                label = { Text(if (lang == AppLanguage.GU) "ગામ / તાલુકો / જિલ્લો (વૈકલ્પિક)" else "Village / Taluka / District (Optional)") },
                modifier = Modifier.fillMaxWidth()
            )
        }
        itemsIndexed(members) { idx, member ->
            ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Member #${idx + 1}", fontWeight = FontWeight.Bold)
                        if (members.size > 1) {
                            IconButton(onClick = { members.removeAt(idx) }, modifier = Modifier.size(32.dp)) {
                                Icon(Icons.Default.Delete, contentDescription = "Remove")
                            }
                        }
                    }
                    OutlinedTextField(
                        value = member.name,
                        onValueChange = { members[idx] = member.copy(name = it) },
                        label = { Text("Full Name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        relationChoices.forEach { rel ->
                            FilterChip(
                                selected = member.relation == rel,
                                onClick = { members[idx] = member.copy(relation = rel) },
                                label = { Text(rel, maxLines = 1) }
                            )
                        }
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedTextField(
                            value = member.age,
                            onValueChange = { members[idx] = member.copy(age = it.filter { ch -> ch.isDigit() }.take(3)) },
                            label = { Text("Age") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true,
                            modifier = Modifier.width(100.dp)
                        )
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                            Checkbox(
                                checked = member.isAlive,
                                onCheckedChange = { members[idx] = member.copy(isAlive = it) }
                            )
                            Text(if (member.isAlive) "Living / હયાત" else "Deceased / અવસાન")
                        }
                    }
                }
            }
        }
        item {
            OutlinedButton(
                onClick = { members.add(PdfEngine.FamilyMember("", "Son / પુત્ર", "", true)) },
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.PersonAdd, contentDescription = null)
                Spacer(Modifier.width(6.dp))
                Text(if (lang == AppLanguage.GU) "વારસદાર ઉમેરો" else "Add Heir / Family Member")
            }
        }
        item {
            Button(
                onClick = {
                    val cleanMembers = members.filter { it.name.isNotBlank() }
                    val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "pedhinamu_${System.currentTimeMillis()}.pdf")
                    PdfEngine.generateFamilyTreePdf(headName, villageTaluka, cleanMembers, out)
                    onOpenPdf(out)
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.PictureAsPdf, contentDescription = null)
                Spacer(Modifier.width(6.dp))
                Text(if (lang == AppLanguage.GU) "વંશાવળી PDF બનાવો" else "Generate Pedhinamu PDF")
            }
        }
    }
}

// 9. Images to PDF
@Composable
private fun ImagesToPdfTool(lang: AppLanguage, onOpenPdf: (File) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val uris = remember { mutableStateListOf<Uri>() }
    var busy by remember { mutableStateOf(false) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia()) { picked ->
        picked.forEach { if (it !in uris) uris.add(it) }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            OutlinedButton(
                onClick = { picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.AddPhotoAlternate, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text(if (lang == AppLanguage.GU) "ફોટા પસંદ કરો / ઉમેરો" else "Select / Add Photos")
            }
        }
        itemsIndexed(uris) { idx, uri ->
            ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(10.dp)) {
                Row(
                    modifier = Modifier.padding(10.dp).fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("${idx + 1}. ${queryDisplayName(context, uri)}", modifier = Modifier.weight(1f), maxLines = 1, overflow = TextOverflow.Ellipsis)
                    IconButton(onClick = { if (idx > 0) uris.add(idx - 1, uris.removeAt(idx)) }, enabled = idx > 0) {
                        Icon(Icons.Default.ArrowUpward, contentDescription = "Move Up")
                    }
                    IconButton(onClick = { if (idx < uris.lastIndex) uris.add(idx + 1, uris.removeAt(idx)) }, enabled = idx < uris.lastIndex) {
                        Icon(Icons.Default.ArrowDownward, contentDescription = "Move Down")
                    }
                    IconButton(onClick = { uris.removeAt(idx) }) {
                        Icon(Icons.Default.Close, contentDescription = "Remove")
                    }
                }
            }
        }
        if (uris.isNotEmpty()) {
            item {
                Button(
                    enabled = !busy,
                    onClick = {
                        busy = true
                        scope.launch {
                            val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "images_${System.currentTimeMillis()}.pdf")
                            val res = withContext(Dispatchers.IO) { runCatching { PdfEngine.imagesToPdf(context, uris.toList(), out) } }
                            busy = false
                            res.onSuccess { onOpenPdf(it) }
                                .onFailure { Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_LONG).show() }
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(if (lang == AppLanguage.GU) "${uris.size} ફોટામાંથી PDF બનાવો" else "Create PDF (${uris.size} Photos)")
                }
            }
        }
        if (busy) item { LinearProgressIndicator(modifier = Modifier.fillMaxWidth()) }
    }
}

// 10. PDF Merge
@Composable
private fun PdfMergeTool(lang: AppLanguage, onOpenPdf: (File) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    data class PdfQueueItem(val uri: Uri, val name: String, val pages: Int)
    val queue = remember { mutableStateListOf<PdfQueueItem>() }
    var busy by remember { mutableStateOf(false) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { picked ->
        scope.launch {
            picked.forEach { u ->
                if (queue.none { it.uri == u }) {
                    val (pg, _) = withContext(Dispatchers.IO) { runCatching { PdfEngine.getPdfInfo(context, u) }.getOrDefault(0 to 0L) }
                    queue.add(PdfQueueItem(u, queryDisplayName(context, u), pg))
                }
            }
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            OutlinedButton(
                onClick = { picker.launch(arrayOf("application/pdf")) },
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.PostAdd, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text(if (lang == AppLanguage.GU) "PDF ફાઈલો ઉમેરો" else "Add PDF Files")
            }
        }
        itemsIndexed(queue) { idx, item ->
            ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(10.dp)) {
                Row(
                    modifier = Modifier.padding(10.dp).fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("${idx + 1}. ${item.name}", fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${item.pages} pages", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    IconButton(onClick = { if (idx > 0) queue.add(idx - 1, queue.removeAt(idx)) }, enabled = idx > 0) {
                        Icon(Icons.Default.ArrowUpward, contentDescription = "Up")
                    }
                    IconButton(onClick = { if (idx < queue.lastIndex) queue.add(idx + 1, queue.removeAt(idx)) }, enabled = idx < queue.lastIndex) {
                        Icon(Icons.Default.ArrowDownward, contentDescription = "Down")
                    }
                    IconButton(onClick = { queue.removeAt(idx) }) {
                        Icon(Icons.Default.Close, contentDescription = "Remove")
                    }
                }
            }
        }
        if (queue.size >= 2) {
            item {
                Button(
                    enabled = !busy,
                    onClick = {
                        busy = true
                        scope.launch {
                            val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "merged_${System.currentTimeMillis()}.pdf")
                            val res = withContext(Dispatchers.IO) { runCatching { PdfEngine.mergePdfs(context, queue.map { it.uri }, out) } }
                            busy = false
                            res.onSuccess { onOpenPdf(it) }
                                .onFailure { Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_LONG).show() }
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(if (lang == AppLanguage.GU) "${queue.size} PDF મર્જ કરો" else "Merge ${queue.size} PDFs")
                }
            }
        } else if (queue.size == 1) {
            item {
                Text("Add at least 1 more PDF to merge.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        if (busy) item { LinearProgressIndicator(modifier = Modifier.fillMaxWidth()) }
    }
}

// 11. PDF Page Organizer (Reorder, Rotate, Remove)
@Composable
private fun PdfPageOrganizerTool(lang: AppLanguage, onOpenPdf: (File) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    data class OrganizerPage(val srcIndex: Int, val thumb: Bitmap, var rotateDeg: Int = 0)

    var selectedUri by remember { mutableStateOf<Uri?>(null) }
    val pages = remember { mutableStateListOf<OrganizerPage>() }
    var busy by remember { mutableStateOf(false) }

    DisposableEffect(Unit) {
        onDispose { pages.forEach { if (!it.thumb.isRecycled) it.thumb.recycle() } }
    }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        selectedUri = uri
        busy = true
        scope.launch {
            pages.forEach { if (!it.thumb.isRecycled) it.thumb.recycle() }
            pages.clear()
            val thumbs = withContext(Dispatchers.IO) { runCatching { PdfEngine.renderPdfThumbnails(context, uri) }.getOrDefault(emptyList()) }
            thumbs.forEachIndexed { idx, bmp -> pages.add(OrganizerPage(idx, bmp, 0)) }
            busy = false
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            OutlinedButton(
                onClick = { picker.launch(arrayOf("application/pdf")) },
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.PictureAsPdf, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text(if (selectedUri == null) "Select PDF to Organize" else "Change PDF")
            }
        }
        if (busy) item { LinearProgressIndicator(modifier = Modifier.fillMaxWidth()) }
        itemsIndexed(pages, key = { _, p -> p.srcIndex }) { idx, p ->
            ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(10.dp)) {
                Row(
                    modifier = Modifier.padding(10.dp).fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Image(
                        bitmap = p.thumb.asImageBitmap(),
                        contentDescription = "Page ${p.srcIndex + 1}",
                        modifier = Modifier.size(56.dp, 74.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Page #${idx + 1} (Orig ${p.srcIndex + 1})", fontWeight = FontWeight.Bold)
                        Text("Rotation: ${p.rotateDeg}°", style = MaterialTheme.typography.bodySmall)
                    }
                    IconButton(onClick = { pages[idx] = p.copy(rotateDeg = (p.rotateDeg + 90) % 360) }) {
                        Icon(Icons.Default.Rotate90DegreesCw, contentDescription = "Rotate 90")
                    }
                    IconButton(onClick = { if (idx > 0) pages.add(idx - 1, pages.removeAt(idx)) }, enabled = idx > 0) {
                        Icon(Icons.Default.ArrowUpward, contentDescription = "Up")
                    }
                    IconButton(onClick = { if (idx < pages.lastIndex) pages.add(idx + 1, pages.removeAt(idx)) }, enabled = idx < pages.lastIndex) {
                        Icon(Icons.Default.ArrowDownward, contentDescription = "Down")
                    }
                    IconButton(onClick = { if (pages.size > 1) pages.removeAt(idx) }, enabled = pages.size > 1) {
                        Icon(Icons.Default.Delete, contentDescription = "Remove")
                    }
                }
            }
        }
        if (selectedUri != null && pages.isNotEmpty()) {
            item {
                Button(
                    enabled = !busy,
                    onClick = {
                        val uri = selectedUri ?: return@Button
                        busy = true
                        scope.launch {
                            val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "organized_${System.currentTimeMillis()}.pdf")
                            val specs = pages.map { PdfEngine.PageSpec(it.srcIndex, it.rotateDeg) }
                            val res = withContext(Dispatchers.IO) {
                                runCatching {
                                    PdfEngine.transformPdf(
                                        context = context,
                                        pdfUri = uri,
                                        outFile = out,
                                        pageSpecs = specs,
                                        showPageNumbers = false
                                    )
                                }
                            }
                            busy = false
                            res.onSuccess { onOpenPdf(it) }
                                .onFailure { Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_LONG).show() }
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(if (lang == AppLanguage.GU) "સુધારેલ PDF સાચવો (${pages.size} પાના)" else "Save Organized PDF (${pages.size} Pages)")
                }
            }
        }
    }
}

// 12. Compress PDF
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun CompressPdfTool(lang: AppLanguage, onOpenPdf: (File) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var scale by remember { mutableFloatStateOf(0.55f) }
    var busy by remember { mutableStateOf(false) }
    var statsText by remember { mutableStateOf<String?>(null) }
    var outPdf by remember { mutableStateOf<File?>(null) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        busy = true
        scope.launch {
            val (_, origBytes) = withContext(Dispatchers.IO) { runCatching { PdfEngine.getPdfInfo(context, uri) }.getOrDefault(0 to 0L) }
            val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "compressed_${System.currentTimeMillis()}.pdf")
            val res = withContext(Dispatchers.IO) {
                runCatching {
                    PdfEngine.transformPdf(
                        context = context,
                        pdfUri = uri,
                        outFile = out,
                        scaleFactor = scale,
                        showPageNumbers = false,
                        useRgb565 = true
                    )
                }
            }
            busy = false
            res.onSuccess { f ->
                outPdf = f
                statsText = if (origBytes > 0L) {
                    "Original: ${formatFileSize(origBytes)}  →  Compressed: ${formatFileSize(f.length())}"
                } else {
                    "Compressed size: ${formatFileSize(f.length())}"
                }
            }.onFailure {
                Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_LONG).show()
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Compression Quality Preset:", fontWeight = FontWeight.SemiBold)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(selected = scale == 0.72f, onClick = { scale = 0.72f }, label = { Text("Light (High Quality)") })
            FilterChip(selected = scale == 0.55f, onClick = { scale = 0.55f }, label = { Text("Balanced") })
            FilterChip(selected = scale == 0.40f, onClick = { scale = 0.40f }, label = { Text("Strong (Smallest)") })
        }
        Button(
            enabled = !busy,
            onClick = { picker.launch(arrayOf("application/pdf")) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (lang == AppLanguage.GU) "PDF પસંદ કરી કમ્પ્રેસ કરો" else "Select PDF to Compress")
        }
        if (busy) LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
        statsText?.let { st ->
            ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(st, fontWeight = FontWeight.Bold)
                    outPdf?.let { f ->
                        Button(onClick = { onOpenPdf(f) }, modifier = Modifier.fillMaxWidth()) {
                            Text("Open / Save / Share PDF")
                        }
                    }
                }
            }
        }
    }
}

// 13. Image Size Reducer (KB / MB)
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ImageReducerTool(lang: AppLanguage) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var targetKbText by remember { mutableStateOf("100") }
    var busy by remember { mutableStateOf(false) }
    var resultFile by remember { mutableStateOf<File?>(null) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        busy = true
        scope.launch {
            val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "compressed_${System.currentTimeMillis()}.jpg")
            val res = withContext(Dispatchers.IO) {
                runCatching { PdfEngine.compressImageToTargetKb(context, uri, targetKbText.toIntOrNull() ?: 100, out) }
            }
            busy = false
            res.onSuccess { resultFile = it }
                .onFailure { Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_LONG).show() }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Quick Target Presets:", fontWeight = FontWeight.SemiBold)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(20 to "20 KB", 50 to "50 KB", 100 to "100 KB", 200 to "200 KB", 500 to "500 KB", 1024 to "1 MB").forEach { (kb, lbl) ->
                FilterChip(
                    selected = targetKbText == kb.toString(),
                    onClick = { targetKbText = kb.toString() },
                    label = { Text(lbl) }
                )
            }
        }
        OutlinedTextField(
            value = targetKbText,
            onValueChange = { targetKbText = it.filter { ch -> ch.isDigit() }.take(5) },
            label = { Text("Target Maximum Size (KB)") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            enabled = !busy,
            onClick = { picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (lang == AppLanguage.GU) "ફોટો પસંદ કરી સાઈઝ ઘટાડો" else "Pick Image & Compress")
        }
        if (busy) LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
        resultFile?.let { ImageResultCard(it) }
    }
}

// 16. Passport Photo Maker
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PassportPhotoTool(lang: AppLanguage, onOpenPdf: (File) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var asPdfSheet by remember { mutableStateOf(true) }
    var copies by remember { mutableIntStateOf(6) }
    var addBorder by remember { mutableStateOf(true) }
    var busy by remember { mutableStateOf(false) }
    var resultJpg by remember { mutableStateOf<File?>(null) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        busy = true
        scope.launch {
            val ext = if (asPdfSheet) "pdf" else "jpg"
            val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "passport_${System.currentTimeMillis()}.$ext")
            val res = withContext(Dispatchers.IO) {
                runCatching { PdfEngine.createPassportPhoto(context, uri, asPdfSheet, out, copies, addBorder) }
            }
            busy = false
            res.onSuccess { f ->
                if (asPdfSheet) onOpenPdf(f) else resultJpg = f
            }.onFailure { Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_LONG).show() }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(selected = !asPdfSheet, onClick = { asPdfSheet = false }, label = { Text("Single Photo (JPG)") })
            FilterChip(selected = asPdfSheet, onClick = { asPdfSheet = true }, label = { Text("Printable A4 Sheet (PDF)") })
        }
        if (asPdfSheet) {
            Text("Copies on A4 Sheet:", fontWeight = FontWeight.SemiBold)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf(4, 6, 9, 12).forEach { count ->
                    FilterChip(selected = copies == count, onClick = { copies = count }, label = { Text("$count Photos") })
                }
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Checkbox(checked = addBorder, onCheckedChange = { addBorder = it })
            Text("Add clean cut border")
        }
        Button(
            enabled = !busy,
            onClick = { picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (lang == AppLanguage.GU) "પાસપોર્ટ ફોટો બનાવો" else "Pick Photo & Generate")
        }
        if (busy) LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
        resultJpg?.let { ImageResultCard(it, "35×45mm Passport Ratio (413×531 px)") }
    }
}

// 17. Signature Resizer
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SignatureResizerTool(lang: AppLanguage) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var widthText by remember { mutableStateOf("200") }
    var heightText by remember { mutableStateOf("80") }
    var maxKbText by remember { mutableStateOf("20") }
    var busy by remember { mutableStateOf(false) }
    var resultFile by remember { mutableStateOf<File?>(null) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        busy = true
        scope.launch {
            val w = widthText.toIntOrNull() ?: 200
            val h = heightText.toIntOrNull() ?: 80
            val kb = maxKbText.toIntOrNull() ?: 20
            val out = File(File(context.filesDir, "tool_outputs").apply { mkdirs() }, "sig_${w}x${h}_${System.currentTimeMillis()}.jpg")
            val res = withContext(Dispatchers.IO) {
                runCatching { PdfEngine.resizeImageExact(context, uri, w, h, kb, out) }
            }
            busy = false
            res.onSuccess { resultFile = it }
                .onFailure { Toast.makeText(context, "Error: ${it.message}", Toast.LENGTH_LONG).show() }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Portal Presets:", fontWeight = FontWeight.SemiBold)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            AssistChip(onClick = { widthText = "150"; heightText = "60"; maxKbText = "15" }, label = { Text("OJAS (150×60, 15KB)") })
            AssistChip(onClick = { widthText = "200"; heightText = "80"; maxKbText = "30" }, label = { Text("GPSC (200×80, 30KB)") })
            AssistChip(onClick = { widthText = "140"; heightText = "60"; maxKbText = "20" }, label = { Text("SSC (140×60, 20KB)") })
        }
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = widthText,
                onValueChange = { widthText = it.filter { ch -> ch.isDigit() }.take(4) },
                label = { Text("Width (px)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.weight(1f)
            )
            OutlinedTextField(
                value = heightText,
                onValueChange = { heightText = it.filter { ch -> ch.isDigit() }.take(4) },
                label = { Text("Height (px)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                modifier = Modifier.weight(1f)
            )
        }
        OutlinedTextField(
            value = maxKbText,
            onValueChange = { maxKbText = it.filter { ch -> ch.isDigit() }.take(4) },
            label = { Text("Max File Size (KB)") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            enabled = !busy,
            onClick = { picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (lang == AppLanguage.GU) "સહી ઈમેજ પસંદ કરો" else "Pick Signature Image")
        }
        if (busy) LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
        resultFile?.let { ImageResultCard(it, "Target: ${widthText}×${heightText} px, <= $maxKbText KB") }
    }
}
