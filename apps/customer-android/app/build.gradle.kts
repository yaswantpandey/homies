plugins {
  alias(libs.plugins.android.application)
  alias(libs.plugins.compose.compiler)
  alias(libs.plugins.kotlin.serialization)
}

val useLocalDemo = providers.gradleProperty("homiesDemo").orNull == "true"

fun clientSetting(name: String, defaultValue: String = ""): String {
    val value = providers.gradleProperty(name).orElse(defaultValue).get()
    require(value.none { it == '"' || it == '\\' || it.isISOControl() })
    return "\"$value\""
}

android {
    namespace = "com.example.homiesapp"
    compileSdk = 36
    sourceSets.getByName("main").assets.srcDir("../../web/public/osm")
    defaultConfig {
        applicationId = "com.ecotech.homies"
        minSdk = 24
        targetSdk = 36
        buildConfigField("boolean", "LOCAL_DEMO", "false")
        buildConfigField("String", "API_URL", clientSetting("homiesApiUrl"))
        buildConfigField(
            "String",
            "SUPABASE_URL",
            clientSetting("homiesSupabaseUrl", "https://xgloqphymcxpqilvflat.supabase.co")
        )
        buildConfigField(
            "String",
            "SUPABASE_PUBLISHABLE_KEY",
            clientSetting("homiesSupabaseKey", "sb_publishable_tLvhOgcV5OdFxa2uN2Ivhg_NQW2Qy2u")
        )
        versionCode = 1
        versionName = "1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        debug {
            if (useLocalDemo) {
                buildConfigField("boolean", "LOCAL_DEMO", "true")
            }
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    buildFeatures {
        compose = true
        aidl = false
        buildConfig = true
        shaders = false
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

androidComponents.onVariants { variant ->
    if (useLocalDemo && variant.buildType == "debug") {
        variant.applicationId.set("com.example.homiesapp")
    }
}

kotlin {
    jvmToolchain(17)
}

dependencies {
    val composeBom = platform(libs.androidx.compose.bom)
    implementation(composeBom)
    androidTestImplementation(composeBom)

    // Core Android dependencies
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)

    // Arch Components
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.viewmodel.compose)

    // Compose
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation("androidx.compose.material:material-icons-extended")
    debugImplementation(libs.androidx.compose.ui.tooling)
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)

    // Local tests: jUnit, coroutines, Android runner
    testImplementation(libs.junit)
    testImplementation(libs.kotlinx.coroutines.test)

    // Instrumented tests: jUnit rules and runners
    androidTestImplementation(libs.androidx.test.core)
    androidTestImplementation(libs.androidx.test.ext.junit)
    androidTestImplementation(libs.androidx.test.runner)
    androidTestImplementation(libs.androidx.test.espresso.core)

    // Navigation
    implementation(libs.androidx.navigation3.ui)
    implementation(libs.androidx.navigation3.runtime)
    implementation(libs.androidx.lifecycle.viewmodel.navigation3)
}
