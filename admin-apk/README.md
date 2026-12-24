# SecureView Admin APK

A lightweight Android WebView app for the SecureView admin panel.

- Opens: `https://secure-view-xi.vercel.app/admin` (keeps the saved session; only asks for login after logout, 3 days of inactivity, or an invalid session)
- Fingerprint sign-in: after the first successful password login, the login page shows "Sign in with fingerprint". Credentials are stored encrypted with an Android Keystore AES key and unlocked through the system biometric prompt (Android 9+).
- Supports file uploads (product images), downloads and the back button
- Signed with a local debug key (installable via "unknown sources", not for Play Store)

## Build

Requirements: Android SDK, Java (Android Studio's JBR works), and the paths configured at the top of `build.ps1`.

```powershell
powershell -ExecutionPolicy Bypass -File admin-apk/build.ps1
```

Output: `admin-apk/SecureViewAdmin.apk`

## Install

Copy the APK to an Android phone, open it, allow "Install unknown apps" for the file manager, and install.

## Change the URL

Edit `ADMIN_URL` in `src/com/secureview/admin/MainActivity.java`, then rebuild.
