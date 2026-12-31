package app.hankan.study;

import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    public static final String EXTRA_OPEN_WORD = "open_word";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(HankanWidgetPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        applySystemBarTheme();

        // Include IME insets so Android 15-16 edge-to-edge software keyboard never covers inputs
        View content = findViewById(android.R.id.content);
        if (content != null) {
            ViewCompat.setOnApplyWindowInsetsListener(content, (v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars()
                        | WindowInsetsCompat.Type.displayCutout()
                        | WindowInsetsCompat.Type.ime()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
        }

        handleOpenWordIntent(getIntent(), false);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applySystemBarTheme();
    }

    private void applySystemBarTheme() {
        boolean isNight = (getResources().getConfiguration().uiMode
            & Configuration.UI_MODE_NIGHT_MASK)
            == Configuration.UI_MODE_NIGHT_YES;
        WindowInsetsControllerCompat insetsController =
            new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        insetsController.setAppearanceLightStatusBars(!isNight);
        insetsController.setAppearanceLightNavigationBars(!isNight);
        View content = findViewById(android.R.id.content);
        if (content != null) {
            content.setBackgroundColor(Color.parseColor(isNight ? "#1E1E1E" : "#FFFFFF"));
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleOpenWordIntent(intent, true);
    }

    private void handleOpenWordIntent(Intent intent, boolean dispatchImmediately) {
        if (intent == null) return;
        String word = null;
        try {
            word = intent.getStringExtra(EXTRA_OPEN_WORD);
            if (word == null) {
                Uri data = intent.getData();
                if (data != null && data.isHierarchical()) {
                    word = data.getQueryParameter("word");
                }
            }
        } catch (Exception ignored) {
            return;
        }
        if (word == null || word.trim().isEmpty()) return;
        final String clean = word.trim();
        WidgetStore.setPendingOpenWord(this, clean);
        if (dispatchImmediately && getBridge() != null) {
            final WebView wv = getBridge().getWebView();
            if (wv != null) {
                final String js = "window.dispatchEvent(new CustomEvent('hankan:open-word',{detail:"
                    + JSONObject.quote(clean) + "}));";
                wv.post(() -> {
                    if (!isFinishing() && !isDestroyed()) {
                        wv.evaluateJavascript(js, null);
                    }
                });
            }
        }
    }
}
