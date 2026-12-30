package app.hankan.study;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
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
        boolean isNight = (getResources().getConfiguration().uiMode
            & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
            == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        WindowInsetsControllerCompat insetsController =
            new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        insetsController.setAppearanceLightStatusBars(!isNight);

        // Apply system status/navigation bar insets so WebView content never overlaps OS bars
        View content = findViewById(android.R.id.content);
        if (content != null) {
            content.setBackgroundColor(Color.parseColor(isNight ? "#181818" : "#F7F8F7"));
            ViewCompat.setOnApplyWindowInsetsListener(content, (v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
        }

        handleOpenWordIntent(getIntent(), false);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleOpenWordIntent(intent, true);
    }

    private void handleOpenWordIntent(Intent intent, boolean dispatchImmediately) {
        if (intent == null) return;
        String word = intent.getStringExtra(EXTRA_OPEN_WORD);
        if (word == null && intent.getData() != null) {
            word = intent.getData().getQueryParameter("word");
        }
        if (word == null || word.trim().isEmpty()) return;
        final String clean = word.trim();
        WidgetStore.setPendingOpenWord(this, clean);
        if (dispatchImmediately && getBridge() != null && getBridge().getWebView() != null) {
            String js = "window.dispatchEvent(new CustomEvent('hankan:open-word',{detail:"
                + JSONObject.quote(clean) + "}));";
            getBridge().getWebView().post(() -> getBridge().getWebView().evaluateJavascript(js, null));
        }
    }
}
