package app.hankan.study;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Calendar;

public final class WidgetStore {
    private static final String PREFS = "hankan_widget_store";
    private static final String KEY_CARDS = "cards_json";
    private static final String KEY_DUE_COUNT = "due_count";
    private static final String KEY_SETTINGS = "settings_json";
    private static final String KEY_INDEX = "current_index";
    private static final String KEY_REVEALED = "meaning_revealed";
    private static final String KEY_PENDING_GRADES = "pending_grades_json";
    private static final String KEY_PENDING_OPEN_WORD = "pending_open_word";
    private static final String KEY_WIDGET_THEME = "widget_theme";
    private static final String KEY_WIDGET_OPACITY = "widget_opacity";
    private static final String KEY_WIDGET_BG_ENABLED = "widget_bg_enabled";

    private WidgetStore() {}

    public static void setPendingOpenWord(Context ctx, String word) {
        prefs(ctx).edit().putString(KEY_PENDING_OPEN_WORD, word != null ? word.trim() : "").apply();
    }

    public static String consumePendingOpenWord(Context ctx) {
        SharedPreferences p = prefs(ctx);
        String word = p.getString(KEY_PENDING_OPEN_WORD, "");
        if (word != null && !word.isEmpty()) {
            p.edit().remove(KEY_PENDING_OPEN_WORD).apply();
            return word;
        }
        return "";
    }

    public static void saveWidgetAppearance(Context ctx, String themeMode, int opacityPct) {
        saveWidgetAppearance(ctx, true, themeMode, opacityPct);
    }

    public static void saveWidgetAppearance(Context ctx, boolean bgEnabled, String themeMode, int opacityPct) {
        String mode = ("light".equals(themeMode) || "dark".equals(themeMode)) ? themeMode : "system";
        int clamped = Math.max(0, Math.min(100, opacityPct));
        prefs(ctx).edit()
            .putBoolean(KEY_WIDGET_BG_ENABLED, bgEnabled)
            .putString(KEY_WIDGET_THEME, mode)
            .putInt(KEY_WIDGET_OPACITY, clamped)
            .apply();
    }

    public static boolean isWidgetBgEnabled(Context ctx) {
        return prefs(ctx).getBoolean(KEY_WIDGET_BG_ENABLED, true);
    }

    public static String getWidgetThemeMode(Context ctx) {
        return prefs(ctx).getString(KEY_WIDGET_THEME, "system");
    }

    public static int getWidgetOpacity(Context ctx) {
        return prefs(ctx).getInt(KEY_WIDGET_OPACITY, 40);
    }

    /** Maps 0..100 slider to alpha [26..255]: keeps 0..99% strictly in 1..254 for One UI blur hook. */
    public static int mapOpacityToAlpha(int opacityPct) {
        int clamped = Math.max(0, Math.min(100, opacityPct));
        if (clamped >= 100) return 255;
        return 26 + Math.round(clamped * 2.28f);
    }

    public static boolean resolveWidgetIsDark(Context ctx) {
        String mode = getWidgetThemeMode(ctx);
        if ("dark".equals(mode)) return true;
        if ("light".equals(mode)) return false;
        int nightMask = ctx.getResources().getConfiguration().uiMode
            & android.content.res.Configuration.UI_MODE_NIGHT_MASK;
        return nightMask == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }

    public static boolean applyWidgetBg(Context ctx, RemoteViews views) {
        boolean bgEnabled = isWidgetBgEnabled(ctx);
        boolean isDark = bgEnabled ? resolveWidgetIsDark(ctx) : true;
        if (!bgEnabled) {
            views.setViewVisibility(android.R.id.background, View.INVISIBLE);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                views.setColorStateList(
                    android.R.id.background,
                    "setBackgroundTintList",
                    ColorStateList.valueOf(Color.TRANSPARENT)
                );
            } else {
                views.setInt(android.R.id.background, "setBackgroundColor", Color.TRANSPARENT);
            }
            return true;
        }

        views.setViewVisibility(android.R.id.background, View.VISIBLE);
        int alpha = mapOpacityToAlpha(getWidgetOpacity(ctx));
        int argb = isDark
            ? Color.argb(alpha, 0x1E, 0x1E, 0x1E)
            : Color.argb(alpha, 0xFF, 0xFF, 0xFF);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            views.setColorStateList(
                android.R.id.background,
                "setBackgroundTintList",
                ColorStateList.valueOf(argb)
            );
        } else {
            views.setInt(android.R.id.background, "setBackgroundColor", argb);
        }
        return isDark;
    }

    public static PendingIntent buildOpenWordPendingIntent(Context ctx, String word, int reqCode) {
        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.setFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP
        );
        if (word != null && !word.trim().isEmpty()) {
            String trimmed = word.trim();
            openIntent.setData(Uri.parse("hankan://lookup?word=" + Uri.encode(trimmed)));
            openIntent.putExtra(MainActivity.EXTRA_OPEN_WORD, trimmed);
        }
        return PendingIntent.getActivity(
            ctx, reqCode, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static void saveQueue(Context ctx, String cardsJson, int dueCount, String settingsJson) {
        SharedPreferences p = prefs(ctx);
        int idx = p.getInt(KEY_INDEX, 0);
        int len = parseArray(cardsJson).length();
        if (len == 0 || idx >= len) idx = 0;
        p.edit()
            .putString(KEY_CARDS, cardsJson != null ? cardsJson : "[]")
            .putInt(KEY_DUE_COUNT, Math.max(0, dueCount))
            .putString(KEY_SETTINGS, settingsJson != null ? settingsJson : "{}")
            .putInt(KEY_INDEX, idx)
            .apply();
    }

    public static JSONObject getSettings(Context ctx) {
        try {
            return new JSONObject(prefs(ctx).getString(KEY_SETTINGS, "{}"));
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    public static boolean isLockscreenEnabled(Context ctx) {
        return getSettings(ctx).optBoolean("lockscreenEnabled", false);
    }

    public static boolean isRemindOnScreenOn(Context ctx) {
        return getSettings(ctx).optBoolean("remindOnScreenOn", false);
    }

    public static int getIntervalMinutes(Context ctx) {
        int mins = getSettings(ctx).optInt("intervalMinutes", 60);
        return Math.max(15, mins);
    }

    public static boolean isQuietHoursEnabled(Context ctx) {
        return getSettings(ctx).optBoolean("quietHoursEnabled", true);
    }

    public static boolean isHideMeaningByDefault(Context ctx) {
        return getSettings(ctx).optBoolean("hideMeaningByDefault", true);
    }

    public static boolean isQuietHoursNow(Context ctx) {
        if (!isQuietHoursEnabled(ctx)) return false;
        int hour = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        return hour >= 23 || hour < 7;
    }

    public static int getDueCount(Context ctx) {
        return prefs(ctx).getInt(KEY_DUE_COUNT, 0);
    }

    public static boolean isMeaningRevealed(Context ctx) {
        return !isHideMeaningByDefault(ctx) || prefs(ctx).getBoolean(KEY_REVEALED, false);
    }

    public static JSONObject getCurrentCard(Context ctx) {
        SharedPreferences p = prefs(ctx);
        JSONArray arr = parseArray(p.getString(KEY_CARDS, "[]"));
        if (arr.length() == 0) return null;
        int idx = p.getInt(KEY_INDEX, 0);
        if (idx < 0 || idx >= arr.length()) idx = 0;
        return arr.optJSONObject(idx);
    }

    public static void toggleReveal(Context ctx) {
        SharedPreferences p = prefs(ctx);
        boolean next = !p.getBoolean(KEY_REVEALED, false);
        p.edit().putBoolean(KEY_REVEALED, next).apply();
    }

    public static void setRevealed(Context ctx, boolean revealed) {
        prefs(ctx).edit().putBoolean(KEY_REVEALED, revealed).apply();
    }

    public static void advanceCard(Context ctx) {
        SharedPreferences p = prefs(ctx);
        JSONArray arr = parseArray(p.getString(KEY_CARDS, "[]"));
        if (arr.length() == 0) return;
        int next = (p.getInt(KEY_INDEX, 0) + 1) % arr.length();
        p.edit()
            .putInt(KEY_INDEX, next)
            .putBoolean(KEY_REVEALED, false)
            .apply();
    }

    public static void markCurrentRemembered(Context ctx) {
        SharedPreferences p = prefs(ctx);
        JSONObject card = getCurrentCard(ctx);
        if (card == null) return;
        try {
            JSONArray pending = parseArray(p.getString(KEY_PENDING_GRADES, "[]"));
            JSONObject grade = new JSONObject();
            grade.put("mappingId", card.optString("mappingId", ""));
            grade.put("hskId", card.optString("hskId", ""));
            grade.put("jlptId", card.optString("jlptId", ""));
            grade.put("gradedAt", System.currentTimeMillis());
            pending.put(grade);

            int due = p.getInt(KEY_DUE_COUNT, 0);
            if (card.optBoolean("isDue", false) && due > 0) {
                due--;
            }
            p.edit()
                .putString(KEY_PENDING_GRADES, pending.toString())
                .putInt(KEY_DUE_COUNT, due)
                .apply();
        } catch (Exception ignored) {
        }
        advanceCard(ctx);
    }

    public static String consumePendingGrades(Context ctx) {
        SharedPreferences p = prefs(ctx);
        String raw = p.getString(KEY_PENDING_GRADES, "[]");
        p.edit().putString(KEY_PENDING_GRADES, "[]").apply();
        return raw;
    }

    private static JSONArray parseArray(String json) {
        try {
            return new JSONArray(json != null ? json : "[]");
        } catch (Exception e) {
            return new JSONArray();
        }
    }
}
