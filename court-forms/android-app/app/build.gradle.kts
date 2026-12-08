plugins {
    id("com.android.application")
}

android {
    namespace = "in.courtforms.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "in.courtforms.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 4
        versionName = "1.1.2"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
