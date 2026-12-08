# Keep WebView JS bridge intact
-keepclassmembers class in.courtforms.app.MainActivity$BlobBridge {
    @android.webkit.JavascriptInterface <methods>;
}
