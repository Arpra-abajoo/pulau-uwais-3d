package id.pulauuwais.game;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView view;
    private PermissionRequest pending;
    private static final String HOME = "https://arpra-abajoo.github.io/pulau-uwais-3d/";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
                Uri u = req.getUrl();
                if ("https".equals(u.getScheme()) && "arpra-abajoo.github.io".equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/pulau-uwais-3d/")) return false;
                if ("https".equals(u.getScheme())) startActivity(new Intent(Intent.ACTION_VIEW, u));
                return true;
            }
        });
        view.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest request) {
                if (!"https://arpra-abajoo.github.io".equals(request.getOrigin().toString())) { request.deny(); return; }
                boolean audio = false;
                for (String resource : request.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) audio = true;
                if (!audio) { request.deny(); return; }
                runOnUiThread(() -> {
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    else { pending = request; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 7); }
                });
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request) { if (pending == request) pending = null; }
        });
        setContentView(view);
        if (state == null) view.loadUrl(HOME); else view.restoreState(state);
    }
    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code == 7 && pending != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) pending.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else pending.deny();
            pending = null;
        }
    }
    @Override protected void onSaveInstanceState(Bundle state) { view.saveState(state); super.onSaveInstanceState(state); }
    @Override public void onBackPressed() { if (view.canGoBack()) view.goBack(); else super.onBackPressed(); }
    @Override protected void onDestroy() { if (pending != null) pending.deny(); view.destroy(); super.onDestroy(); }
}
