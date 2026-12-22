package in.courtforms.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private static final String APP_URL = "https://court-forms-web.pages.dev/?source=apk";
    private static final int FILE_CHOOSER_CODE = 1001;

    private WebView webView;
    private ProgressBar progressBar;
    private View splashOverlay;
    private boolean splashDismissed = false;
    private ValueCallback<Uri[]> filePathCallback;
    private long lastBackPressMs = 0L;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        prepareEdgeToEdgeWindow();

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        root.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        // Respect status bar, display cutout, navigation bar & keyboard across Android 7..16 (incl. API 35+ forced edge-to-edge)
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    Insets bars = insets.getInsets(
                            WindowInsets.Type.systemBars()
                                    | WindowInsets.Type.displayCutout()
                                    | WindowInsets.Type.ime()
                    );
                    v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                    return WindowInsets.CONSUMED;
                } else {
                    v.setPadding(
                            insets.getSystemWindowInsetLeft(),
                            insets.getSystemWindowInsetTop(),
                            insets.getSystemWindowInsetRight(),
                            insets.getSystemWindowInsetBottom()
                    );
                    return insets.consumeSystemWindowInsets();
                }
            }
        });

        try {
            webView = new WebView(this);
        } catch (Throwable err) {
            setContentView(root);
            applySystemBarAppearance();
            android.widget.TextView fallback = new android.widget.TextView(this);
            fallback.setText("Android System WebView could not be initialized. Please update Android System WebView from Play Store and reopen Court Forms.");
            fallback.setTextColor(Color.parseColor("#0F172A"));
            fallback.setTextSize(15);
            fallback.setPadding(48, 96, 48, 48);
            root.addView(fallback);
            return;
        }
        webView.setBackgroundColor(Color.parseColor("#F8FAFC"));
        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        progressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setMax(100);
        progressBar.setProgressTintList(android.content.res.ColorStateList.valueOf(Color.parseColor("#EA580C")));
        progressBar.setVisibility(View.GONE);
        int barHeightPx = Math.round(3 * getResources().getDisplayMetrics().density);
        FrameLayout.LayoutParams barLp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, barHeightPx);
        barLp.gravity = Gravity.TOP;
        root.addView(progressBar, barLp);

        splashOverlay = createSplashOverlay();
        root.addView(splashOverlay, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        setContentView(root);
        applySystemBarAppearance();
        root.requestApplyInsets();

        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                hideSplashOverlay();
            }
        }, 6500);

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setSupportZoom(true);
        ws.setBuiltInZoomControls(true);
        ws.setDisplayZoomControls(false);
        ws.setUserAgentString(ws.getUserAgentString() + " CourtFormsAPK/1.1.2");

        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);

        webView.addJavascriptInterface(new BlobBridge(), "AndroidBlobDownloader");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost();
                if (host != null && (host.endsWith("court-forms-web.pages.dev") || host.endsWith("courtforms.in"))) {
                    return false;
                }
                if ("tel".equals(uri.getScheme()) || "mailto".equals(uri.getScheme()) || "whatsapp".equals(uri.getScheme())
                        || "http".equals(uri.getScheme()) || "https".equals(uri.getScheme())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (Exception ignored) {
                    }
                    return true;
                }
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                hideSplashOverlay();
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    hideSplashOverlay();
                    String failedUrl = request.getUrl() != null ? request.getUrl().toString() : APP_URL;
                    boolean isTimeout = Build.VERSION.SDK_INT >= Build.VERSION_CODES.M
                            && error != null
                            && error.getErrorCode() == WebViewClient.ERROR_TIMEOUT;
                    showFriendlyOfflinePage(view, failedUrl, isTimeout);
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, android.webkit.WebResourceResponse errorResponse) {
                if (request != null && request.isForMainFrame() && errorResponse != null && errorResponse.getStatusCode() >= 500) {
                    hideSplashOverlay();
                    String failedUrl = request.getUrl() != null ? request.getUrl().toString() : APP_URL;
                    showFriendlyOfflinePage(view, failedUrl, true);
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (newProgress >= 95) {
                    hideSplashOverlay();
                }
                if (newProgress >= 100) {
                    progressBar.setVisibility(View.GONE);
                } else {
                    progressBar.setVisibility(View.VISIBLE);
                    progressBar.setProgress(newProgress);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                filePathCallback = callback;
                try {
                    startActivityForResult(Intent.createChooser(params.createIntent(), "Select File"), FILE_CHOOSER_CODE);
                    return true;
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
            }
        });

        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            if (url.startsWith("blob:") || url.startsWith("data:")) {
                String safeName = URLUtil.guessFileName(url, contentDisposition, mimeType);
                if (safeName == null || safeName.endsWith(".bin")) {
                    safeName = "CourtForms-" + System.currentTimeMillis() + ".pdf";
                }
                String safeMime = (mimeType == null || mimeType.isEmpty()) ? "application/pdf" : mimeType;
                if (url.startsWith("data:")) {
                    saveDataUrl(url, safeName, safeMime);
                } else {
                    String js = "(async()=>{try{const r=await fetch('" + url.replace("'", "") + "');const b=await r.blob();const rd=new FileReader();rd.onloadend=()=>{AndroidBlobDownloader.saveBase64(rd.result,'" + safeName.replace("'", "") + "','" + safeMime + "');};rd.readAsDataURL(b);}catch(e){}})();";
                    webView.evaluateJavascript(js, null);
                }
            } else {
                try {
                    DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                    req.setMimeType(mimeType);
                    req.setTitle(URLUtil.guessFileName(url, contentDisposition, mimeType));
                    req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, URLUtil.guessFileName(url, contentDisposition, mimeType));
                    DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                    if (dm != null) dm.enqueue(req);
                    Toast.makeText(this, "Downloading to Downloads folder...", Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    } catch (Throwable ignored) {
                    }
                }
            }
        });

        webView.loadUrl(APP_URL);
    }

    private View createSplashOverlay() {
        float density = getResources().getDisplayMetrics().density;
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(Color.WHITE);

        int logoSize = Math.round(88 * density);
        FrameLayout badge = new FrameLayout(this);
        GradientDrawable circle = new GradientDrawable();
        circle.setShape(GradientDrawable.OVAL);
        circle.setColor(Color.parseColor("#0F4BA1"));
        badge.setBackground(circle);

        ImageView icon = new ImageView(this);
        icon.setImageResource(R.drawable.ic_launcher_foreground);
        badge.addView(icon, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));
        box.addView(badge, new LinearLayout.LayoutParams(logoSize, logoSize));

        TextView title = new TextView(this);
        title.setText("COURT FORMS");
        title.setTextSize(22);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(Color.parseColor("#0F4BA1"));
        title.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        );
        titleLp.topMargin = Math.round(16 * density);
        box.addView(title, titleLp);

        TextView sub = new TextView(this);
        sub.setText("કોર્ટ • જનસેવા • મહેસૂલ પોર્ટલ");
        sub.setTextSize(12);
        sub.setTextColor(Color.parseColor("#475569"));
        sub.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams subLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
        );
        subLp.topMargin = Math.round(4 * density);
        box.addView(sub, subLp);

        ProgressBar spinner = new ProgressBar(this);
        spinner.setIndeterminate(true);
        spinner.setIndeterminateTintList(android.content.res.ColorStateList.valueOf(Color.parseColor("#EA580C")));
        LinearLayout.LayoutParams spinLp = new LinearLayout.LayoutParams(
                Math.round(32 * density),
                Math.round(32 * density)
        );
        spinLp.topMargin = Math.round(20 * density);
        box.addView(spinner, spinLp);

        return box;
    }

    private void showFriendlyOfflinePage(WebView view, String targetUrl, boolean isSlowOrServer) {
        String safeUrl = (targetUrl == null || targetUrl.isEmpty() || targetUrl.startsWith("data:"))
                ? APP_URL
                : targetUrl.replace("'", "\\'");
        String title = isSlowOrServer ? "ઇન્ટરનેટ ધીમું છે" : "ઇન્ટરનેટ કનેક્શન નથી";
        String msgGu = isSlowOrServer
                ? "સર્વર જવાબ આપવામાં સમય લઈ રહ્યું છે. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો."
                : "કૃપા કરીને તમારું Wi-Fi અથવા મોબાઇલ ડેટા ચાલુ કરો અને ફરી પ્રયાસ કરો.";
        String msgEn = isSlowOrServer
                ? "Connection is slow or the server is busy. Please try again in a moment."
                : "No internet connection. Please turn on Wi-Fi or mobile data and try again.";
        String html = "<!doctype html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'>"
                + "<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f8fafc;font-family:sans-serif;padding:24px;box-sizing:border-box}"
                + ".card{background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:32px 24px;max-width:340px;width:100%;text-align:center;box-shadow:0 4px 16px rgba(15,23,42,.06)}"
                + ".badge{width:56px;height:56px;border-radius:16px;background:#fff7ed;color:#ea580c;display:inline-flex;align-items:center;justify-content:center;font-size:26px;font-weight:bold;margin-bottom:14px}"
                + "h2{color:#0f4ba1;font-size:20px;margin:0 0 8px}p{color:#334155;font-size:14px;line-height:1.5;margin:0 0 8px}.en{color:#64748b;font-size:12px;margin-bottom:20px}"
                + "button{width:100%;background:#ea580c;color:#fff;border:none;padding:13px 20px;border-radius:12px;font-weight:700;font-size:15px}</style></head>"
                + "<body><div class='card'><div class='badge'>!</div>"
                + "<h2>" + title + "</h2><p>" + msgGu + "</p><p class='en'>" + msgEn + "</p>"
                + "<button onclick=\"location.href='" + safeUrl + "'\">ફરી પ્રયાસ કરો (Retry)</button>"
                + "</div></body></html>";
        view.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
    }

    private void hideSplashOverlay() {
        if (splashDismissed || splashOverlay == null) return;
        splashDismissed = true;
        splashOverlay.animate()
                .alpha(0f)
                .setDuration(260)
                .withEndAction(new Runnable() {
                    @Override
                    public void run() {
                        if (splashOverlay != null) {
                            splashOverlay.setVisibility(View.GONE);
                        }
                    }
                })
                .start();
    }

    @SuppressWarnings("deprecation")
    private void prepareEdgeToEdgeWindow() {
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
                getWindow().setStatusBarColor(Color.WHITE);
                getWindow().setNavigationBarColor(Color.WHITE);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                getWindow().setDecorFitsSystemWindows(false);
            }
        } catch (Throwable ignored) {
        }
    }

    @SuppressWarnings("deprecation")
    private void applySystemBarAppearance() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                WindowInsetsController wic = getWindow().getInsetsController();
                if (wic != null) {
                    int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                            | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    wic.setSystemBarsAppearance(mask, mask);
                }
            } else {
                int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                }
                getWindow().getDecorView().setSystemUiVisibility(flags);
            }
        } catch (Throwable ignored) {
        }
    }

    private void saveDataUrl(String dataUrl, String fileName, String mimeType) {
        try {
            int comma = dataUrl.indexOf(',');
            if (comma < 0) return;
            byte[] bytes = Base64.decode(dataUrl.substring(comma + 1), Base64.DEFAULT);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
                cv.put(MediaStore.Downloads.MIME_TYPE, mimeType);
                cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/CourtForms");
                Uri item = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (item != null) {
                    try (OutputStream os = getContentResolver().openOutputStream(item)) {
                        if (os != null) os.write(bytes);
                    }
                }
            } else {
                File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                File out = new File(dir, fileName);
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    fos.write(bytes);
                }
            }
            runOnUiThread(() -> Toast.makeText(this, "PDF Downloads/CourtForms માં સેવ થઈ ગઈ: " + fileName, Toast.LENGTH_LONG).show());
        } catch (Exception e) {
            runOnUiThread(() -> Toast.makeText(this, "PDF સેવ થઈ શકી નથી. કૃપા કરીને ફરી પ્રયાસ કરો.", Toast.LENGTH_SHORT).show());
        }
    }

    public class BlobBridge {
        @JavascriptInterface
        public void saveBase64(String dataUrl, String fileName, String mimeType) {
            saveDataUrl(dataUrl, fileName, mimeType);
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER_CODE && filePathCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        } else {
            super.onActivityResult(requestCode, resultCode, data);
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && webView.canGoBack()) {
            webView.goBack();
            return true;
        }
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            long now = System.currentTimeMillis();
            if (now - lastBackPressMs < 2000L) {
                finish();
                return true;
            }
            lastBackPressMs = now;
            Toast.makeText(this, "Press back again to exit", Toast.LENGTH_SHORT).show();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }
}
