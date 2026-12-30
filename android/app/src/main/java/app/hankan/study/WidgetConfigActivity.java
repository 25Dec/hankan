package app.hankan.study;

import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.RenderEffect;
import android.graphics.Shader;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.widget.SeekBar;
import android.widget.TextView;
import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.SwitchCompat;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class WidgetConfigActivity extends AppCompatActivity {
    private int appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private boolean bgEnabled = true;
    private String selectedMode = "system";
    private int selectedOpacity = 40;

    private View previewBlurBg;
    private View previewCard;
    private View layoutBgControls;
    private TextView previewMeta;
    private TextView previewZh;
    private TextView previewP;
    private TextView previewJa;
    private TextView previewR;
    private TextView previewMeaning;
    private TextView txtOpacityValue;
    private TextView txtModeSummary;
    private TextView btnModeSystem;
    private TextView btnModeLight;
    private TextView btnModeDark;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setResult(RESULT_CANCELED);

        Intent intent = getIntent();
        if (intent != null && intent.getExtras() != null) {
            appWidgetId = intent.getExtras().getInt(
                AppWidgetManager.EXTRA_APPWIDGET_ID,
                AppWidgetManager.INVALID_APPWIDGET_ID
            );
        }

        setContentView(R.layout.activity_widget_config);
        EdgeToEdge.enable(this);

        View rootContent = findViewById(android.R.id.content);
        if (rootContent != null) {
            ViewCompat.setOnApplyWindowInsetsListener(rootContent, (v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
        }

        bgEnabled = WidgetStore.isWidgetBgEnabled(this);
        selectedMode = WidgetStore.getWidgetThemeMode(this);
        selectedOpacity = WidgetStore.getWidgetOpacity(this);

        previewBlurBg = findViewById(R.id.preview_blur_bg);
        previewCard = findViewById(R.id.preview_card);
        layoutBgControls = findViewById(R.id.layout_bg_controls);
        previewMeta = findViewById(R.id.preview_meta);
        previewZh = findViewById(R.id.preview_zh);
        previewP = findViewById(R.id.preview_p);
        previewJa = findViewById(R.id.preview_ja);
        previewR = findViewById(R.id.preview_r);
        previewMeaning = findViewById(R.id.preview_meaning);
        txtOpacityValue = findViewById(R.id.txt_opacity_value);
        txtModeSummary = findViewById(R.id.txt_mode_summary);
        btnModeSystem = findViewById(R.id.btn_mode_system);
        btnModeLight = findViewById(R.id.btn_mode_light);
        btnModeDark = findViewById(R.id.btn_mode_dark);

        SwitchCompat switchBg = findViewById(R.id.switch_bg_enabled);
        switchBg.setChecked(bgEnabled);
        switchBg.setOnCheckedChangeListener((buttonView, isChecked) -> {
            bgEnabled = isChecked;
            updatePreview();
        });

        SeekBar seekOpacity = findViewById(R.id.seek_opacity);
        seekOpacity.setProgress(selectedOpacity);
        seekOpacity.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                selectedOpacity = progress;
                updatePreview();
            }

            @Override
            public void onStartTrackingTouch(SeekBar seekBar) {}

            @Override
            public void onStopTrackingTouch(SeekBar seekBar) {}
        });

        btnModeSystem.setOnClickListener(v -> {
            selectedMode = "system";
            updatePreview();
        });
        btnModeLight.setOnClickListener(v -> {
            selectedMode = "light";
            updatePreview();
        });
        btnModeDark.setOnClickListener(v -> {
            selectedMode = "dark";
            updatePreview();
        });

        View btnCancel = findViewById(R.id.btn_cancel_widget_config);
        btnCancel.setOnClickListener(v -> finish());

        View btnSave = findViewById(R.id.btn_save_widget_config);
        btnSave.setOnClickListener(v -> {
            WidgetStore.saveWidgetAppearance(this, bgEnabled, selectedMode, selectedOpacity);
            HankanWidgetProvider.refreshAll(this);
            HankanCompactWidgetProvider.refreshAll(this);
            HankanLargeWidgetProvider.refreshAll(this);

            Intent result = new Intent();
            result.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
            setResult(RESULT_OK, result);
            finish();
        });

        updatePreview();
    }

    private void updatePreview() {
        layoutBgControls.setVisibility(bgEnabled ? View.VISIBLE : View.GONE);
        txtOpacityValue.setText(getString(R.string.widget_config_opacity_pct, selectedOpacity));

        if ("light".equals(selectedMode)) {
            txtModeSummary.setText(R.string.widget_config_mode_light);
        } else if ("dark".equals(selectedMode)) {
            txtModeSummary.setText(R.string.widget_config_mode_dark);
        } else {
            txtModeSummary.setText(R.string.widget_config_mode_system);
        }

        styleModeButton(btnModeSystem, "system".equals(selectedMode));
        styleModeButton(btnModeLight, "light".equals(selectedMode));
        styleModeButton(btnModeDark, "dark".equals(selectedMode));

        boolean isDark;
        if (!bgEnabled) {
            isDark = true;
        } else if ("dark".equals(selectedMode)) {
            isDark = true;
        } else if ("light".equals(selectedMode)) {
            isDark = false;
        } else {
            int nightMask = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            isDark = nightMask == Configuration.UI_MODE_NIGHT_YES;
        }

        if (!bgEnabled) {
            previewBlurBg.setVisibility(View.GONE);
            previewCard.setBackground(null);
        } else {
            int alpha = WidgetStore.mapOpacityToAlpha(selectedOpacity);
            int bgColor = isDark
                ? Color.argb(alpha, 0x1E, 0x1E, 0x1E)
                : Color.argb(alpha, 0xFF, 0xFF, 0xFF);
            int borderColor = isDark
                ? Color.argb(Math.min(200, Math.max(48, alpha)), 0xFF, 0xFF, 0xFF)
                : Color.argb(Math.min(220, Math.max(64, alpha)), 0xFF, 0xFF, 0xFF);

            // Frosted blur layer under translucent preview card (mirrors One UI glass blur)
            if (selectedOpacity < 100) {
                previewBlurBg.setVisibility(View.VISIBLE);
                GradientDrawable blurFill = new GradientDrawable();
                blurFill.setColor(isDark ? Color.argb(72, 0x3A, 0x3F, 0x4E) : Color.argb(90, 0xE8, 0xE4, 0xDC));
                blurFill.setCornerRadius(44f);
                previewBlurBg.setBackground(blurFill);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    previewBlurBg.setRenderEffect(RenderEffect.createBlurEffect(26f, 26f, Shader.TileMode.CLAMP));
                }
            } else {
                previewBlurBg.setVisibility(View.GONE);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    previewBlurBg.setRenderEffect(null);
                }
            }

            GradientDrawable gd = new GradientDrawable();
            gd.setColor(bgColor);
            gd.setCornerRadius(44f);
            gd.setStroke(2, borderColor);
            previewCard.setBackground(gd);
        }

        int ink = isDark ? Color.parseColor("#FFFFFF") : Color.parseColor("#222222");
        int muted = isDark ? Color.parseColor("#C7CCC9") : Color.parseColor("#5F6B64");
        int zhColor = isDark ? Color.parseColor("#F08B7C") : Color.parseColor("#A63222");
        int jaColor = isDark ? Color.parseColor("#69C4DC") : Color.parseColor("#12576B");

        previewMeta.setTextColor(muted);
        previewZh.setTextColor(zhColor);
        previewP.setTextColor(muted);
        previewJa.setTextColor(jaColor);
        previewR.setTextColor(muted);
        previewMeaning.setTextColor(ink);
    }

    private void styleModeButton(TextView btn, boolean selected) {
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(24f);
        if (selected) {
            bg.setColor(ContextCompat.getColor(this, R.color.widget_primary_bg));
            btn.setTextColor(ContextCompat.getColor(this, R.color.widget_primary_fg));
        } else {
            bg.setColor(ContextCompat.getColor(this, R.color.widget_btn_bg));
            bg.setStroke(2, ContextCompat.getColor(this, R.color.widget_border));
            btn.setTextColor(ContextCompat.getColor(this, R.color.widget_ink));
        }
        btn.setBackground(bg);
    }
}
