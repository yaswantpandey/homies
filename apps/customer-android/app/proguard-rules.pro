# Homies Customer Android Release ProGuard / R8 Keep Rules

# Keep JSON & Serialization models
-keepattributes *Annotation*, Signature, InnerClasses, EnclosingMethod
-keepclassmembers class com.example.homiesapp.data.** { *; }

# Suppress harmless warnings from optional transitive JVM references
-dontwarn org.codehaus.mojo.animal_sniffer.IgnoreJRERequirement
