package com.example.homiesapp.ui.profile

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.example.homiesapp.BuildConfig
import com.example.homiesapp.data.CustomerAuth
import com.example.homiesapp.data.SupabaseAuthException
import com.example.homiesapp.data.User
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

@Composable
fun SignInDialog(auth: CustomerAuth, onDismiss: () -> Unit, onSignedIn: (User) -> Unit) {
    var createAccount by remember { mutableStateOf(false) }
    var fullName by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    val formReady = !busy &&
        email.isNotBlank() &&
        password.length >= 6 &&
        (!createAccount || fullName.trim().length >= 2)

    AlertDialog(
        onDismissRequest = { if (!busy) onDismiss() },
        title = { Text(if (createAccount) "Create Homies account" else "Customer sign in") },
        text = {
            Column(
                Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (BuildConfig.LOCAL_DEMO) {
                    Text("Local demo mode connected.")
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(
                        selected = !createAccount,
                        onClick = { if (!busy) { createAccount = false; error = null } },
                        label = { Text("Sign in") },
                    )
                    FilterChip(
                        selected = createAccount,
                        onClick = { if (!busy) { createAccount = true; error = null } },
                        label = { Text("Create account") },
                    )
                }
                if (createAccount) {
                    OutlinedTextField(
                        value = fullName,
                        onValueChange = { fullName = it },
                        label = { Text("Full Name") },
                        enabled = !busy,
                        singleLine = true,
                    )
                }
                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it },
                    label = { Text("Email") },
                    enabled = !busy,
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                )
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password (6+ chars)") },
                    enabled = !busy,
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                )
                error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
            }
        },
        confirmButton = {
            TextButton(
                enabled = formReady,
                onClick = {
                    busy = true
                    error = null
                    scope.launch {
                        try {
                            val signedInUser = if (createAccount) {
                                auth.signUp(fullName, email, password)
                            } else {
                                auth.signIn(email, password)
                            }
                            onSignedIn(signedInUser)
                        } catch (e: CancellationException) {
                            throw e
                        } catch (e: SupabaseAuthException) {
                            error = e.message ?: "Authentication failed."
                        } catch (_: Exception) {
                            error = "Unable to authenticate right now. Please try again."
                        } finally {
                            busy = false
                        }
                    }
                },
            ) {
                Text(
                    if (busy) (if (createAccount) "Creating…" else "Signing in…")
                    else (if (createAccount) "Create account" else "Sign in")
                )
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss, enabled = !busy) { Text("Cancel") }
        },
    )
}
