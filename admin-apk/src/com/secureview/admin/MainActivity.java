package com.secureview.admin;

import android.app.Activity;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.hardware.fingerprint.FingerprintManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.view.KeyEvent;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

public class MainActivity extends Activity {
    private static final String ADMIN_URL = "https://secure-view-xi.vercel.app/admin";
    private static final int FILE_CHOOSER_REQUEST = 1001;

    private static final String PREFS_NAME = "sv_admin_secure";
    private static final String PREF_EMAIL = "email";
    private static final String PREF_PASSWORD = "password";
    private static final String PREF_ENABLED = "enabled";
    private static final String KEY_ALIAS = "sv_biometric_key";

    // android.hardware.biometrics.BiometricConstants values
    private static final int ERROR_CANCELED = 5;
    private static final int ERROR_USER_CANCELED = 10;
    private static final int ERROR_NEGATIVE_BUTTON = 13;

    private WebView webView;
    private SharedPreferences prefs;
    private ValueCallback<Uri[]> filePathCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.setWebViewClient(new WebViewClient());
        webView.addJavascriptInterface(new NativeBridge(), "SecureViewNative");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(
                    WebView webView,
                    ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    startActivityForResult(params.createIntent(), FILE_CHOOSER_REQUEST);
                    return true;
                } catch (Exception error) {
                    filePathCallback = null;
                    return false;
                }
            }
        });

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(
                    String url, String userAgent, String disposition, String mimeType, long length) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception error) {
                    Toast.makeText(MainActivity.this, "Cannot open download", Toast.LENGTH_SHORT).show();
                }
            }
        });

        setContentView(webView);
        webView.loadUrl(ADMIN_URL);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER_REQUEST) {
            if (filePathCallback != null) {
                Uri[] results = null;
                if (resultCode == RESULT_OK && data != null) {
                    if (data.getClipData() != null) {
                        int count = data.getClipData().getItemCount();
                        results = new Uri[count];
                        for (int i = 0; i < count; i++) {
                            results[i] = data.getClipData().getItemAt(i).getUri();
                        }
                    } else if (data.getData() != null) {
                        results = new Uri[] { data.getData() };
                    }
                }
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    // ----------------------------- JavaScript bridge -----------------------------

    private class NativeBridge {
        @JavascriptInterface
        public boolean isBiometricAvailable() {
            return isBiometricSupported();
        }

        @JavascriptInterface
        public boolean hasSavedLogin() {
            return hasSavedLoginInternal();
        }

        @JavascriptInterface
        public String getSavedEmail() {
            return hasSavedLoginInternal() ? prefs.getString(PREF_EMAIL, "") : "";
        }

        @JavascriptInterface
        public void saveLogin(String email, String password) {
            if (email == null || password == null || email.isEmpty() || password.isEmpty()) return;
            try {
                String encrypted = encrypt(password);
                prefs.edit()
                        .putString(PREF_EMAIL, email)
                        .putString(PREF_PASSWORD, encrypted)
                        .putBoolean(PREF_ENABLED, true)
                        .apply();
            } catch (Throwable error) {
                // Keystore unavailable: fingerprint login simply stays disabled.
            }
        }

        @JavascriptInterface
        public void authenticate() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    startBiometricPrompt();
                }
            });
        }
    }

    private boolean hasSavedLoginInternal() {
        return prefs.getBoolean(PREF_ENABLED, false)
                && !prefs.getString(PREF_EMAIL, "").isEmpty()
                && !prefs.getString(PREF_PASSWORD, "").isEmpty();
    }

    private boolean isBiometricSupported() {
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                BiometricManager manager = getSystemService(BiometricManager.class);
                return manager != null
                        && manager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                        == BiometricManager.BIOMETRIC_SUCCESS;
            }
            if (Build.VERSION.SDK_INT == 29) {
                BiometricManager manager = getSystemService(BiometricManager.class);
                return manager != null
                        && manager.canAuthenticate() == BiometricManager.BIOMETRIC_SUCCESS;
            }
            if (Build.VERSION.SDK_INT == 28) {
                FingerprintManager manager = getSystemService(FingerprintManager.class);
                return manager != null
                        && manager.isHardwareDetected()
                        && manager.hasEnrolledFingerprints();
            }
        } catch (Throwable ignored) {
            return false;
        }
        return false;
    }

    private void startBiometricPrompt() {
        if (Build.VERSION.SDK_INT < 28 || !isBiometricSupported()) {
            notifyBiometricDone();
            return;
        }
        if (!hasSavedLoginInternal()) {
            notifyBiometricDone();
            return;
        }
        try {
            BiometricPrompt prompt = new BiometricPrompt.Builder(this)
                    .setTitle("SecureView Admin")
                    .setSubtitle("Use your fingerprint to sign in")
                    .setNegativeButton("Use password", getMainExecutor(), new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            notifyBiometricDone();
                        }
                    })
                    .build();

            prompt.authenticate(
                    new CancellationSignal(),
                    getMainExecutor(),
                    new BiometricPrompt.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                            deliverSavedLogin();
                        }

                        @Override
                        public void onAuthenticationError(int errorCode, CharSequence errString) {
                            notifyBiometricDone();
                            if (errorCode != ERROR_CANCELED
                                    && errorCode != ERROR_USER_CANCELED
                                    && errorCode != ERROR_NEGATIVE_BUTTON) {
                                Toast.makeText(
                                                MainActivity.this,
                                                errString != null ? errString : "Fingerprint authentication failed",
                                                Toast.LENGTH_SHORT)
                                        .show();
                            }
                        }
                    });
        } catch (Throwable error) {
            notifyBiometricDone();
            Toast.makeText(this, "Fingerprint is not available on this device", Toast.LENGTH_SHORT).show();
        }
    }

    private void deliverSavedLogin() {
        try {
            String email = prefs.getString(PREF_EMAIL, "");
            String password = decrypt(prefs.getString(PREF_PASSWORD, ""));
            if (email.isEmpty() || password.isEmpty()) {
                notifyBiometricDone();
                return;
            }
            final String script = "window.__svBiometricLogin && window.__svBiometricLogin("
                    + JSONObject.quote(email)
                    + ","
                    + JSONObject.quote(password)
                    + ");";
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    webView.evaluateJavascript(script, null);
                }
            });
        } catch (Throwable error) {
            notifyBiometricDone();
            Toast.makeText(this, "Could not unlock saved login. Please sign in with password.", Toast.LENGTH_SHORT)
                    .show();
        }
    }

    private void notifyBiometricDone() {
        webView.post(new Runnable() {
            @Override
            public void run() {
                webView.evaluateJavascript(
                        "window.__svBiometricDone && window.__svBiometricDone(false);", null);
            }
        });
    }

    // ----------------------------- Credential encryption -----------------------------

    private SecretKey getOrCreateKey() throws Exception {
        KeyStore keyStore = KeyStore.getInstance("AndroidKeyStore");
        keyStore.load(null);
        if (keyStore.containsAlias(KEY_ALIAS)) {
            KeyStore.Entry entry = keyStore.getEntry(KEY_ALIAS, null);
            if (entry instanceof KeyStore.SecretKeyEntry) {
                return ((KeyStore.SecretKeyEntry) entry).getSecretKey();
            }
        }
        KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        KeyGenParameterSpec spec = new KeyGenParameterSpec.Builder(
                        KEY_ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build();
        generator.init(spec);
        return generator.generateKey();
    }

    private String encrypt(String plain) throws Exception {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey());
        byte[] iv = cipher.getIV();
        byte[] data = cipher.doFinal(plain.getBytes(StandardCharsets.UTF_8));
        return Base64.encodeToString(iv, Base64.NO_WRAP)
                + ":"
                + Base64.encodeToString(data, Base64.NO_WRAP);
    }

    private String decrypt(String stored) throws Exception {
        String[] parts = stored.split(":", 2);
        if (parts.length != 2) throw new IllegalArgumentException("Invalid stored credentials");
        byte[] iv = Base64.decode(parts[0], Base64.NO_WRAP);
        byte[] data = Base64.decode(parts[1], Base64.NO_WRAP);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, getOrCreateKey(), new GCMParameterSpec(128, iv));
        return new String(cipher.doFinal(data), StandardCharsets.UTF_8);
    }
}
