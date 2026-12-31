package app.hankan.study;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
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
    private static final String KEY_PENDING_OPEN_WORD = "pending_open_word";
    private static final String KEY_LAST_ROTATED_AT = "last_rotated_at";
    private static final int MAX_STORED_CARDS = 200;
    private static final Object LOCK = new Object();

    private WidgetStore() {}

    public static void setPendingOpenWord(Context ctx, String word) {
        synchronized (LOCK) {
            prefs(ctx).edit().putString(KEY_PENDING_OPEN_WORD, word != null ? word.trim() : "").apply();
        }
    }

    public static String consumePendingOpenWord(Context ctx) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(ctx);
            String word = p.getString(KEY_PENDING_OPEN_WORD, "");
            if (word != null && !word.isEmpty()) {
                p.edit().remove(KEY_PENDING_OPEN_WORD).apply();
                return word;
            }
            return "";
        }
    }

    public static PendingIntent buildOpenWordPendingIntent(Context ctx, String word, int reqCode) {
        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.setFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP
        );
        // Do NOT call setData() per word; otherwise PendingIntent leaks a new OS record per word
        if (word != null && !word.trim().isEmpty()) {
            openIntent.putExtra(MainActivity.EXTRA_OPEN_WORD, word.trim());
        }
        return PendingIntent.getActivity(
            ctx, reqCode, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static SharedPreferences prefs(Context ctx) {
        return ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static void saveQueue(Context ctx, String cardsJson, int dueCount, String settingsJson) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(ctx);
            JSONArray raw = parseArray(cardsJson);
            JSONArray capped = raw;
            if (raw.length() > MAX_STORED_CARDS) {
                capped = new JSONArray();
                for (int i = 0; i < MAX_STORED_CARDS; i++) {
                    capped.put(raw.opt(i));
                }
            }
            int idx = p.getInt(KEY_INDEX, 0);
            if (capped.length() == 0 || idx >= capped.length()) idx = 0;
            String safeSettings = settingsJson != null ? settingsJson : "{}";
            boolean hideByDefault = true;
            try {
                hideByDefault = new JSONObject(safeSettings).optBoolean("hideMeaningByDefault", true);
            } catch (Exception ignored) {
            }
            SharedPreferences.Editor editor = p.edit()
                .putString(KEY_CARDS, capped.toString())
                .putInt(KEY_DUE_COUNT, Math.max(0, dueCount))
                .putString(KEY_SETTINGS, safeSettings)
                .putInt(KEY_INDEX, idx);
            if (!p.contains(KEY_REVEALED)) {
                editor.putBoolean(KEY_REVEALED, !hideByDefault);
            }
            editor.apply();
        }
    }

    public static JSONObject getSettings(Context ctx) {
        synchronized (LOCK) {
            try {
                return new JSONObject(prefs(ctx).getString(KEY_SETTINGS, "{}"));
            } catch (Exception e) {
                return new JSONObject();
            }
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
        synchronized (LOCK) {
            return prefs(ctx).getInt(KEY_DUE_COUNT, 0);
        }
    }

    public static boolean isMeaningRevealed(Context ctx) {
        synchronized (LOCK) {
            return prefs(ctx).getBoolean(KEY_REVEALED, !isHideMeaningByDefault(ctx));
        }
    }

    public static JSONObject getCurrentCard(Context ctx) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(ctx);
            JSONArray arr = parseArray(p.getString(KEY_CARDS, "[]"));
            if (arr.length() == 0) return null;
            int idx = p.getInt(KEY_INDEX, 0);
            if (idx < 0 || idx >= arr.length()) idx = 0;
            return arr.optJSONObject(idx);
        }
    }

    public static void toggleReveal(Context ctx) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(ctx);
            boolean current = p.getBoolean(KEY_REVEALED, !isHideMeaningByDefault(ctx));
            p.edit().putBoolean(KEY_REVEALED, !current).apply();
        }
    }

    public static void setRevealed(Context ctx, boolean revealed) {
        synchronized (LOCK) {
            prefs(ctx).edit().putBoolean(KEY_REVEALED, revealed).apply();
        }
    }

    /** Returns true if the card advanced so callers can sync sibling widgets & notifications. */
    public static boolean maybeAutoRotate(Context ctx) {
        synchronized (LOCK) {
            if (isQuietHoursNow(ctx)) return false;
            SharedPreferences p = prefs(ctx);
            JSONArray arr = parseArray(p.getString(KEY_CARDS, "[]"));
            if (arr.length() <= 1) return false;
            long now = System.currentTimeMillis();
            long last = p.getLong(KEY_LAST_ROTATED_AT, 0L);
            if (last == 0L || now < last) {
                p.edit().putLong(KEY_LAST_ROTATED_AT, now).apply();
                return false;
            }
            long intervalMs = Math.max(15L, getIntervalMinutes(ctx)) * 60L * 1000L;
            if (now - last >= intervalMs) {
                advanceCardLocked(ctx, p, arr, now);
                return true;
            }
            return false;
        }
    }

    public static void advanceCard(Context ctx) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(ctx);
            JSONArray arr = parseArray(p.getString(KEY_CARDS, "[]"));
            if (arr.length() == 0) return;
            advanceCardLocked(ctx, p, arr, System.currentTimeMillis());
        }
    }

    private static void advanceCardLocked(Context ctx, SharedPreferences p, JSONArray arr, long now) {
        int next = (p.getInt(KEY_INDEX, 0) + 1) % arr.length();
        p.edit()
            .putInt(KEY_INDEX, next)
            .putBoolean(KEY_REVEALED, !isHideMeaningByDefault(ctx))
            .putLong(KEY_LAST_ROTATED_AT, now)
            .apply();
    }

    public static void markCurrentRemembered(Context ctx) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(ctx);
            JSONArray arr = parseArray(p.getString(KEY_CARDS, "[]"));
            if (arr.length() == 0) return;
            int idx = p.getInt(KEY_INDEX, 0);
            if (idx < 0 || idx >= arr.length()) idx = 0;
            JSONObject card = arr.optJSONObject(idx);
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
            advanceCardLocked(ctx, p, arr, System.currentTimeMillis());
        }
    }

    public static String consumePendingGrades(Context ctx) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(ctx);
            String raw = p.getString(KEY_PENDING_GRADES, "[]");
            p.edit().putString(KEY_PENDING_GRADES, "[]").apply();
            return raw;
        }
    }

    private static JSONArray parseArray(String json) {
        try {
            return new JSONArray(json != null ? json : "[]");
        } catch (Exception e) {
            return new JSONArray();
        }
    }
}
