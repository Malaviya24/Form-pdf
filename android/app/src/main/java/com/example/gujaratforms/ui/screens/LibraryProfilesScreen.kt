package com.example.gujaratforms.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.gujaratforms.data.*
import com.example.gujaratforms.pdf.PdfEngine
import java.io.File

@Composable
fun LibraryProfilesScreen(
    lang: AppLanguage,
    profiles: List<ApplicantProfile>,
    drafts: List<FormDraft>,
    pdfFiles: List<File>,
    bookmarkedForms: List<FormSummary>,
    isLoadingLibrary: Boolean,
    onRefresh: () -> Unit,
    onSaveProfile: (ApplicantProfile) -> Unit,
    onDeleteProfile: (Long) -> Unit,
    onOpenDraft: (Int) -> Unit,
    onDeleteDraft: (Long) -> Unit,
    onOpenPdf: (File) -> Unit,
    onOpenFormDetail: (Int) -> Unit
) {
    var selectedTab by remember { mutableIntStateOf(0) }
    var editingProfile by remember { mutableStateOf<ApplicantProfile?>(null) }

    val tabs = if (lang == AppLanguage.GU) {
        listOf("પ્રોફાઇલ્સ", "ડ્રાફ્ટ્સ", "મારી PDFs", "સેવ કરેલ")
    } else {
        listOf("Profiles", "Drafts", "My PDFs", "Bookmarks")
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            TabRow(selectedTabIndex = selectedTab, modifier = Modifier.weight(1f)) {
                tabs.forEachIndexed { idx, title ->
                    Tab(
                        selected = selectedTab == idx,
                        onClick = { selectedTab = idx },
                        text = { Text(title, maxLines = 1) }
                    )
                }
            }
            IconButton(onClick = onRefresh, enabled = !isLoadingLibrary) {
                Icon(Icons.Default.Refresh, contentDescription = "Refresh library")
            }
        }
        if (isLoadingLibrary) {
            LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
        }

        when (selectedTab) {
            0 -> {
                LazyColumn(
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    item {
                        Button(
                            onClick = { editingProfile = ApplicantProfile() },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Default.PersonAdd, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text(if (lang == AppLanguage.GU) "નવી અરજદાર પ્રોફાઇલ ઉમેરો" else "Add Applicant Profile")
                        }
                    }
                    items(profiles, key = { it.id }) { p ->
                        ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                            Row(
                                modifier = Modifier.padding(14.dp).fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(p.profileName, fontWeight = FontWeight.Bold)
                                    Text(p.fullName, style = MaterialTheme.typography.bodyMedium)
                                    Text("${p.village}, ${p.taluka}, ${p.district} - ${p.pinCode}", style = MaterialTheme.typography.bodySmall)
                                }
                                Row {
                                    IconButton(onClick = { editingProfile = p }) {
                                        Icon(Icons.Default.Edit, contentDescription = "Edit")
                                    }
                                    IconButton(onClick = { onDeleteProfile(p.id) }) {
                                        Icon(Icons.Default.Delete, contentDescription = "Delete")
                                    }
                                }
                            }
                        }
                    }
                }
            }
            1 -> {
                LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(drafts, key = { it.id }) { d ->
                        ElevatedCard(
                            modifier = Modifier.fillMaxWidth().clickable { onOpenDraft(d.formId) },
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Row(
                                modifier = Modifier.padding(14.dp).fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(bi(d.formTitleEn, d.formTitleGu, lang), fontWeight = FontWeight.Bold)
                                    Text("${d.values.size} fields saved • ${d.status}", style = MaterialTheme.typography.bodySmall)
                                }
                                IconButton(onClick = { onDeleteDraft(d.id) }) {
                                    Icon(Icons.Default.Delete, contentDescription = "Delete Draft")
                                }
                            }
                        }
                    }
                }
            }
            2 -> {
                LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(pdfFiles, key = { it.absolutePath }) { f ->
                        ElevatedCard(
                            modifier = Modifier.fillMaxWidth().clickable { onOpenPdf(f) },
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Row(
                                modifier = Modifier.padding(14.dp).fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                                    Icon(Icons.Default.PictureAsPdf, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                                    Spacer(Modifier.width(10.dp))
                                    Column {
                                        Text(f.name, fontWeight = FontWeight.SemiBold, maxLines = 1)
                                        Text("${f.length() / 1024} KB", style = MaterialTheme.typography.bodySmall)
                                    }
                                }
                                val ctx = LocalContext.current
                                IconButton(onClick = { PdfEngine.shareFile(ctx, f) }) {
                                    Icon(Icons.Default.Share, contentDescription = "Share")
                                }
                            }
                        }
                    }
                }
            }
            3 -> {
                LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(bookmarkedForms, key = { it.id }) { form ->
                        ElevatedCard(
                            modifier = Modifier.fillMaxWidth().clickable { onOpenFormDetail(form.id) },
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Text(bi(form.titleEn, form.titleGu, lang), fontWeight = FontWeight.Bold)
                                Text(bi(form.departmentEn, form.departmentGu, lang), style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                }
            }
        }
    }

    editingProfile?.let { prof ->
        ProfileEditorDialog(
            initial = prof,
            lang = lang,
            onDismiss = { editingProfile = null },
            onSave = {
                onSaveProfile(it)
                editingProfile = null
            }
        )
    }
}

@Composable
private fun ProfileEditorDialog(
    initial: ApplicantProfile,
    lang: AppLanguage,
    onDismiss: () -> Unit,
    onSave: (ApplicantProfile) -> Unit
) {
    val context = LocalContext.current
    var profileName by remember { mutableStateOf(initial.profileName) }
    var fullName by remember { mutableStateOf(initial.fullName) }
    var fatherName by remember { mutableStateOf(initial.fatherName) }
    var dob by remember { mutableStateOf(initial.dob) }
    var mobile by remember { mutableStateOf(initial.mobile) }
    var address by remember { mutableStateOf(initial.address) }
    var village by remember { mutableStateOf(initial.village) }
    var taluka by remember { mutableStateOf(initial.taluka) }
    var district by remember { mutableStateOf(initial.district) }
    var pinCode by remember { mutableStateOf(initial.pinCode) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (lang == AppLanguage.GU) "અરજદાર પ્રોફાઇલ" else "Applicant Profile") },
        text = {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.heightIn(max = 420.dp)) {
                item { OutlinedTextField(profileName, { profileName = it }, label = { Text("Profile Label") }, singleLine = true) }
                item { OutlinedTextField(fullName, { fullName = it }, label = { Text(if (lang == AppLanguage.GU) "પૂરું નામ" else "Full Name") }, singleLine = true) }
                item { OutlinedTextField(fatherName, { fatherName = it }, label = { Text(if (lang == AppLanguage.GU) "પિતા/પતિનું નામ" else "Father/Husband Name") }, singleLine = true) }
                item { OutlinedTextField(dob, { dob = it }, label = { Text("DOB (DD/MM/YYYY)") }, singleLine = true) }
                item { OutlinedTextField(mobile, { mobile = it }, label = { Text(if (lang == AppLanguage.GU) "મોબાઇલ" else "Mobile") }, singleLine = true) }
                item { OutlinedTextField(address, { address = it }, label = { Text(if (lang == AppLanguage.GU) "સરનામું" else "Address") }) }
                item { OutlinedTextField(village, { village = it }, label = { Text(if (lang == AppLanguage.GU) "ગામ / શહેર" else "Village / City") }, singleLine = true) }
                item { OutlinedTextField(taluka, { taluka = it }, label = { Text(if (lang == AppLanguage.GU) "તાલુકો" else "Taluka") }, singleLine = true) }
                item { OutlinedTextField(district, { district = it }, label = { Text(if (lang == AppLanguage.GU) "જિલ્લો" else "District") }, singleLine = true) }
                item { OutlinedTextField(pinCode, { pinCode = it }, label = { Text("PIN Code") }, singleLine = true) }
            }
        },
        confirmButton = {
            Button(onClick = {
                onSave(
                    initial.copy(
                        profileName = profileName.ifBlank { "My Profile" },
                        fullName = fullName,
                        fatherName = fatherName,
                        dob = dob,
                        mobile = mobile,
                        address = address,
                        village = village,
                        taluka = taluka,
                        district = district,
                        pinCode = pinCode
                    )
                )
            }) {
                Text(if (lang == AppLanguage.GU) "સાચવો" else "Save")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(if (lang == AppLanguage.GU) "રદ કરો" else "Cancel")
            }
        }
    )
}
