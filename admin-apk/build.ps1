# Builds the SecureView Admin Android APK using the local Android SDK.
# Usage:  powershell -ExecutionPolicy Bypass -File admin-apk/build.ps1
$ErrorActionPreference = "Stop"

$sdk = "C:\Users\user\AppData\Local\Android\Sdk"
$buildTools = Join-Path $sdk "build-tools\36.0.0"
$androidJar = Join-Path $sdk "platforms\android-35\android.jar"
$javaHome = "C:\Program Files\Android\Android Studio\jbr"

if (-not (Test-Path $buildTools)) { throw "Android build-tools not found at $buildTools" }
if (-not (Test-Path $androidJar)) { throw "android.jar not found at $androidJar" }
if (-not (Test-Path "$javaHome\bin\javac.exe")) { throw "Java not found at $javaHome" }

$env:JAVA_HOME = $javaHome
$env:Path = "$javaHome\bin;$env:Path"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

$out = Join-Path $root "build"
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory -Force $out | Out-Null

Write-Host "1/6 Compiling resources and packaging manifest..."
& "$buildTools\aapt2.exe" compile --dir "$root\res" -o "$out\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }
& "$buildTools\aapt2.exe" link -o "$out\base.apk" -I $androidJar --manifest "$root\AndroidManifest.xml" --min-sdk-version 24 --target-sdk-version 34 "$out\res.zip"
if ($LASTEXITCODE -ne 0) { throw "aapt2 failed" }

Write-Host "2/6 Compiling Java..."
& "$javaHome\bin\javac.exe" --release 11 -classpath $androidJar -d "$out\classes" "$root\src\com\secureview\admin\MainActivity.java"
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "3/6 Converting to dex..."
$classFiles = Get-ChildItem "$out\classes" -Recurse -Filter *.class | ForEach-Object { $_.FullName }
& "$buildTools\d8.bat" --lib $androidJar --min-api 24 --output $out @classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

Write-Host "4/6 Adding dex to APK..."
& "$javaHome\bin\jar.exe" uf "$out\base.apk" -C $out classes.dex
if ($LASTEXITCODE -ne 0) { throw "jar failed" }

Write-Host "5/6 Aligning..."
& "$buildTools\zipalign.exe" -f 4 "$out\base.apk" "$out\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

Write-Host "6/6 Signing..."
$keystore = Join-Path $root "debug.keystore"
if (-not (Test-Path $keystore)) {
  & "$javaHome\bin\keytool.exe" -genkeypair -keystore $keystore -storepass android -alias androiddebugkey -keypass android -dname "CN=Android Debug,O=Android,C=US" -keyalg RSA -keysize 2048 -validity 10000
  if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}
& "$buildTools\apksigner.bat" sign --ks $keystore --ks-pass pass:android --key-pass pass:android --out "$root\SecureViewAdmin.apk" "$out\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "apksigner failed" }

& "$buildTools\apksigner.bat" verify --print-certs "$root\SecureViewAdmin.apk" | Select-Object -First 2

Write-Host ""
Write-Host "APK ready: $root\SecureViewAdmin.apk"
