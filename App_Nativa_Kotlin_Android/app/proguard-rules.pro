# ProGuard / R8 Rules for Diesel CFO
# Endurecimiento de release y protección de modelos de datos

-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# Keep Compose & Data Models
-keepclassmembers class * {
    @androidx.compose.runtime.Composable *;
}

# Obfuscate internal financial algorithms
-repackageclasses 'com.example.dieselcfo.obf'
