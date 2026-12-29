package app.hankan.study;

import android.content.Context;
import android.content.SharedPreferences;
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

    private WidgetStore() {}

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
