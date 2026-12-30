package app.hankan.study;

import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.SeekBar;
import android.widget.TextView;
import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class WidgetConfigActivity extends AppCompatActivity {
    private int appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private String selectedMode = "system";
    private int selectedOpacity = 95;

    private View previewCard;
    private TextView previewZh;
    private TextView previewJa;
    private TextView previewMeaning;
    private TextView txtOpacityValue;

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

        selectedMode = WidgetStore.getWidgetThemeMode(this);
        selectedOpacity = WidgetStore.getWidgetOpacity(this);

        previewCard = findViewById(R.id.preview_card);
        previewZh = findViewById(R.id.preview_zh);
        previewJa = findViewById(R.id.preview_ja);
        previewMeaning = findViewById(R.id.preview_meaning);
        txtOpacityValue = findViewById(R.id.txt_opacity_value);

        RadioGroup radioGroup = findViewById(R.id.radio_theme_mode);
        RadioButton rbSystem = findViewById(R.id.rb_mode_system);
        RadioButton rbLight = findViewById(R.id.rb_mode_light);
        RadioButton rbDark = findViewById(R.id.rb_mode_dark);

        if ("light".equals(selectedMode)) rbLight.setChecked(true);
        else if ("dark".equals(selectedMode)) rbDark.setChecked(true);
        else rbSystem.setChecked(true);

        radioGroup.setOnCheckedChangeListener((group, checkedId) -> {
            if (checkedId == R.id.rb_mode_light) selectedMode = "light";
            else if (checkedId == R.id.rb_mode_dark) selectedMode = "dark";
            else selectedMode = "system";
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

        Button btnSave = findViewById(R.id.btn_save_widget_config);
        btnSave.setOnClickListener(v -> {
            WidgetStore.saveWidgetAppearance(this, selectedMode, selectedOpacity);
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
        txtOpacityValue.setText(getString(R.string.widget_config_opacity_pct, selectedOpacity));

        boolean isDark;
        if ("dark".equals(selectedMode)) isDark = true;
        else if ("light".equals(selectedMode)) isDark = false;
        else {
            int nightMask = getResources().getConfiguration().uiMode
                & android.content.res.Configuration.UI_MODE_NIGHT_MASK;
            isDark = nightMask == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        }

        int alpha = Math.round(selectedOpacity * 2.55f);
        int bgColor = isDark
            ? Color.argb(alpha, 0x16, 0x23, 0x1D)
            : Color.argb(alpha, 0xF7, 0xF8, 0xF3);
        int borderColor = isDark
            ? Color.argb(Math.min(255, alpha + 40), 0x24, 0x3D, 0x32)
            : Color.argb(Math.min(255, alpha + 40), 0xCD, 0xD8, 0xCD);

        GradientDrawable gd = new GradientDrawable();
        gd.setColor(bgColor);
        gd.setCornerRadius(32f);
        gd.setStroke(2, borderColor);
        previewCard.setBackground(gd);

        previewZh.setTextColor(isDark ? Color.parseColor("#FF8A7A") : Color.parseColor("#C81E1E"));
        previewJa.setTextColor(isDark ? Color.parseColor("#69C4DC") : Color.parseColor("#12576B"));
        previewMeaning.setTextColor(isDark ? Color.parseColor("#D7E3DC") : Color.parseColor("#1B2922"));
    }
}
