package com.example.gujaratforms.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import com.example.gujaratforms.data.AppLanguage
import com.example.gujaratforms.ui.theme.BrandBlue
import com.example.gujaratforms.ui.theme.BrandGreenCta
import com.example.gujaratforms.ui.theme.BrandOrange

@Composable
fun AuthScreen(
    lang: AppLanguage,
    onToggleLanguage: (AppLanguage) -> Unit,
    onLogin: (mobile: String, password: String, onDone: (String?) -> Unit) -> Unit,
    onRegister: (fullName: String, mobile: String, password: String, onDone: (String?) -> Unit) -> Unit
) {
    var isRegister by remember { mutableStateOf(false) }
    var fullName by remember { mutableStateOf("") }
    var mobile by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var confirmPassword by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    val heroBrush = remember {
        Brush.verticalGradient(listOf(BrandBlue, Color(0xFF1E40AF)))
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .windowInsetsPadding(WindowInsets.safeDrawing)
            .imePadding()
            .verticalScroll(rememberScrollState())
    ) {
        // Brand Header Banner
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(heroBrush)
                .padding(horizontal = 20.dp, vertical = 22.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(Color.White),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                Icons.Default.Description,
                                contentDescription = null,
                                tint = BrandBlue,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text(
                                text = if (lang == AppLanguage.GU) "ગુજરાત ફોર્મ્સ" else "Gujarat Forms",
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                            Text(
                                text = if (lang == AppLanguage.GU) "સત્તાવાર PDF ફોર્મ ડેમો" else "Official Gujarat PDF Forms Demo",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color.White.copy(alpha = 0.88f)
                            )
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White.copy(alpha = 0.16f),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.35f))
                    ) {
                        Row(modifier = Modifier.padding(2.dp)) {
                            AuthLangPill("EN", lang == AppLanguage.EN) { onToggleLanguage(AppLanguage.EN) }
                            AuthLangPill("ગુ", lang == AppLanguage.GU) { onToggleLanguage(AppLanguage.GU) }
                        }
                    }
                }

                Text(
                    text = if (isRegister) {
                        if (lang == AppLanguage.GU) "નવું એકાઉન્ટ બનાવો" else "Create Your Account"
                    } else {
                        if (lang == AppLanguage.GU) "તમારા મોબાઇલ નંબરથી લૉગિન કરો" else "Sign In with Mobile Number"
                    },
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White
                )
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Login / Register Switcher
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    AuthTabButton(
                        title = if (lang == AppLanguage.GU) "લૉગિન" else "Login",
                        selected = !isRegister,
                        modifier = Modifier.weight(1f),
                        onClick = {
                            isRegister = false
                            errorMsg = null
                        }
                    )
                    AuthTabButton(
                        title = if (lang == AppLanguage.GU) "રજીસ્ટર" else "Register",
                        selected = isRegister,
                        modifier = Modifier.weight(1f),
                        onClick = {
                            isRegister = true
                            errorMsg = null
                        }
                    )
                }
            }

            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    if (isRegister) {
                        OutlinedTextField(
                            value = fullName,
                            onValueChange = { fullName = it; errorMsg = null },
                            label = { Text(if (lang == AppLanguage.GU) "પૂરું નામ" else "Full Name") },
                            leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }

                    OutlinedTextField(
                        value = mobile,
                        onValueChange = { input ->
                            mobile = input.filter { it.isDigit() }.take(10)
                            errorMsg = null
                        },
                        label = { Text(if (lang == AppLanguage.GU) "મોબાઇલ નંબર (10 અંક)" else "Mobile Number (10 digits)") },
                        prefix = { Text("+91 ", fontWeight = FontWeight.Bold) },
                        leadingIcon = { Icon(Icons.Default.PhoneAndroid, contentDescription = null) },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth()
                    )

                    OutlinedTextField(
                        value = password,
                        onValueChange = { password = it; errorMsg = null },
                        label = { Text(if (lang == AppLanguage.GU) "પાસવર્ડ" else "Password") },
                        leadingIcon = { Icon(Icons.Default.Lock, contentDescription = null) },
                        trailingIcon = {
                            IconButton(onClick = { showPassword = !showPassword }) {
                                Icon(
                                    imageVector = if (showPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                    contentDescription = "Toggle password"
                                )
                            }
                        },
                        visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (isRegister) {
                        OutlinedTextField(
                            value = confirmPassword,
                            onValueChange = { confirmPassword = it; errorMsg = null },
                            label = { Text(if (lang == AppLanguage.GU) "પાસવર્ડ ફરી લખો" else "Confirm Password") },
                            leadingIcon = { Icon(Icons.Default.Lock, contentDescription = null) },
                            visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }

                    if (!errorMsg.isNullOrBlank()) {
                        Surface(
                            color = Color(0xFFFEE2E2),
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = errorMsg!!,
                                color = Color(0xFF991B1B),
                                style = MaterialTheme.typography.bodySmall,
                                modifier = Modifier.padding(10.dp)
                            )
                        }
                    }

                    Button(
                        enabled = !busy,
                        onClick = {
                            if (mobile.length != 10) {
                                errorMsg = if (lang == AppLanguage.GU) "કૃપા કરીને ૧૦ અંકનો સાચો મોબાઇલ નંબર દાખલ કરો." else "Enter a valid 10-digit mobile number."
                                return@Button
                            }
                            if (isRegister) {
                                if (password.length < 6) {
                                    errorMsg = if (lang == AppLanguage.GU) "પાસવર્ડ ઓછામાં ઓછા ૬ અક્ષરનો હોવો જોઈએ." else "Password must be at least 6 characters."
                                    return@Button
                                }
                                if (password != confirmPassword) {
                                    errorMsg = if (lang == AppLanguage.GU) "બંને પાસવર્ડ સરખા નથી." else "Passwords do not match."
                                    return@Button
                                }
                                busy = true
                                onRegister(fullName, mobile, password) { err ->
                                    busy = false
                                    errorMsg = err
                                }
                            } else {
                                if (password.isEmpty()) {
                                    errorMsg = if (lang == AppLanguage.GU) "પાસવર્ડ દાખલ કરો." else "Please enter your password."
                                    return@Button
                                }
                                busy = true
                                onLogin(mobile, password) { err ->
                                    busy = false
                                    errorMsg = err
                                }
                            }
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = BrandGreenCta,
                            contentColor = Color.White
                        ),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .defaultMinSize(minHeight = 48.dp)
                    ) {
                        if (busy) {
                            CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White, strokeWidth = 2.dp)
                            Spacer(Modifier.width(8.dp))
                        }
                        Text(
                            text = if (isRegister) {
                                if (lang == AppLanguage.GU) "એકાઉન્ટ બનાવો" else "Create Account"
                            } else {
                                if (lang == AppLanguage.GU) "લૉગિન કરો" else "Login"
                            },
                            fontWeight = FontWeight.Bold
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.Center
                    ) {
                        TextButton(
                            onClick = {
                                isRegister = !isRegister
                                errorMsg = null
                            }
                        ) {
                            Text(
                                text = if (isRegister) {
                                    if (lang == AppLanguage.GU) "પહેલેથી એકાઉન્ટ છે? લૉગિન કરો" else "Already have an account? Login"
                                } else {
                                    if (lang == AppLanguage.GU) "નવું એકાઉન્ટ બનાવવું છે? રજીસ્ટર કરો" else "New user? Create an account"
                                },
                                color = BrandBlue,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }
            }

            Surface(
                shape = RoundedCornerShape(12.dp),
                color = Color(0xFFFFF7ED),
                border = BorderStroke(1.dp, Color(0xFFFED7AA))
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.VerifiedUser, contentDescription = null, tint = BrandOrange, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(10.dp))
                    Text(
                        text = if (lang == AppLanguage.GU) {
                            "ડેમો વર્ઝન: હાલ ૨૮ અધિકૃત ગુજરાત સરકારી PDF ફોર્મ્સ અને ૧૫ ફ્રી ટૂલ્સ ઉપલબ્ધ છે."
                        } else {
                            "Demo Release: Includes 28 verified official Gujarat Govt PDF forms and 15 working utility tools."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF7C2D12)
                    )
                }
            }
        }
    }
}

@Composable
private fun AuthTabButton(
    title: String,
    selected: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Surface(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(9.dp),
        color = if (selected) BrandBlue else Color.Transparent
    ) {
        Box(
            modifier = Modifier.padding(vertical = 10.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = title,
                color = if (selected) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                fontWeight = FontWeight.Bold,
                style = MaterialTheme.typography.labelLarge
            )
        }
    }
}

@Composable
private fun AuthLangPill(label: String, selected: Boolean, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .background(if (selected) BrandOrange else Color.Transparent)
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 4.dp)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = Color.White
        )
    }
}
