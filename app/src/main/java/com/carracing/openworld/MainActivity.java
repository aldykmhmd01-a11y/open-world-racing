package com.carracing.openworld;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebResourceRequest;
import android.net.Uri;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

public class MainActivity extends Activity {
 private WebView webView;
 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN |
   View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
   View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
   View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
  webView = new WebView(this);
  setContentView(webView);
  WebSettings s = webView.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setSupportZoom(false);
  s.setMediaPlaybackRequiresUserGesture(true);
  final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
   .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
  webView.setWebViewClient(new WebViewClientCompat() {
   @Override public android.webkit.WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
    return loader.shouldInterceptRequest(r.getUrl());
   }
   @Override public android.webkit.WebResourceResponse shouldInterceptRequest(WebView v, String u) {
    return loader.shouldInterceptRequest(Uri.parse(u));
   }
  });
  webView.loadUrl("https://appassets.androidplatform.net/assets/index.html");
 }
 @Override public void onBackPressed() {
  if (webView != null && webView.canGoBack()) webView.goBack(); else super.onBackPressed();
 }
 @Override protected void onDestroy() {
  if (webView != null) { webView.destroy(); webView = null; }
  super.onDestroy();
 }
}
