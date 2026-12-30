package app.hankan.study;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

public class HankanWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateOne(context, appWidgetManager, appWidgetId);
        }
    }

    public static void refreshAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        ComponentName cn = new ComponentName(ctx, HankanWidgetProvider.class);
        int[] ids = mgr.getAppWidgetIds(cn);
        for (int id : ids) {
            updateOne(ctx, mgr, id);
        }
    }

    private static void updateOne(Context ctx, AppWidgetManager mgr, int widgetId) {
        RemoteViews views = new RemoteViews(ctx.getPackageName(), R.layout.widget_hankan_4x2);
        boolean isDark = WidgetStore.applyWidgetBg(ctx, views);
        applyThemeColors(views, isDark);

        JSONObject card = WidgetStore.getCurrentCard(ctx);
        int dueCount = WidgetStore.getDueCount(ctx);
        String zhWord = card != null ? card.optString("zh", "") : "";

        views.setOnClickPendingIntent(
            R.id.widget_card_body,
            WidgetStore.buildOpenWordPendingIntent(ctx, zhWord, 200)
        );
        views.setOnClickPendingIntent(R.id.btn_reveal, broadcastPi(ctx, LockscreenStudyReceiver.ACTION_REVEAL, 201));
        views.setOnClickPendingIntent(R.id.btn_remembered, broadcastPi(ctx, LockscreenStudyReceiver.ACTION_REMEMBERED, 202));
        views.setOnClickPendingIntent(R.id.btn_next, broadcastPi(ctx, LockscreenStudyReceiver.ACTION_NEXT, 203));

        if (card == null) {
            views.setTextViewText(R.id.txt_meta, "Hankan · HSK ↔ JLPT");
            views.setTextViewText(R.id.txt_due, "");
            views.setTextViewText(R.id.txt_zh, "Mở Hankan");
            views.setTextViewText(R.id.txt_p, "Chạm để nạp từ vựng");
            views.setTextViewText(R.id.txt_ja, "");
            views.setTextViewText(R.id.txt_r, "");
            views.setTextViewText(R.id.txt_meaning, "Mở ứng dụng Hankan lần đầu để đồng bộ thẻ SRS & từ vựng.");
            views.setViewVisibility(R.id.txt_example, View.GONE);
            views.setViewVisibility(R.id.txt_warn, View.GONE);
            mgr.updateAppWidget(widgetId, views);
            return;
        }

        String zh = card.optString("zh", "");
        String p = card.optString("p", "");
        String ja = card.optString("ja", "");
        String r = card.optString("r", "");
        String m = card.optString("m", "");
        String example = card.optString("example", "");
        String kind = card.optString("kind", "");
        String note = card.optString("note", "");
        String hskLevel = card.optString("hskLevel", "HSK");
        String jlptLevel = card.optString("jlptLevel", "");
        boolean revealed = WidgetStore.isMeaningRevealed(ctx);

        views.setTextViewText(R.id.txt_meta, hskLevel + (jlptLevel.isEmpty() ? "" : " · " + jlptLevel));
        views.setTextViewText(R.id.txt_due, dueCount > 0 ? dueCount + " đến hạn" : "Ôn tập");
        views.setTextViewText(R.id.txt_zh, zh);
        views.setTextViewText(R.id.txt_p, p);
        views.setTextViewText(R.id.txt_ja, ja);
        views.setTextViewText(R.id.txt_r, r);
        views.setTextViewText(R.id.txt_meaning, revealed ? m : "Chạm \"Hiện nghĩa\" để kiểm tra");
        views.setTextViewText(R.id.btn_reveal, revealed ? "Ẩn nghĩa" : "Hiện nghĩa");

        if (revealed && !example.isEmpty()) {
            views.setViewVisibility(R.id.txt_example, View.VISIBLE);
            views.setTextViewText(R.id.txt_example, example);
        } else {
            views.setViewVisibility(R.id.txt_example, View.GONE);
        }

        if (revealed && "false_friend".equals(kind)) {
            views.setViewVisibility(R.id.txt_warn, View.VISIBLE);
            views.setTextViewText(R.id.txt_warn, "Bẫy chữ" + (note.isEmpty() ? "" : ": " + note));
        } else {
            views.setViewVisibility(R.id.txt_warn, View.GONE);
        }

        mgr.updateAppWidget(widgetId, views);
    }

    private static void applyThemeColors(RemoteViews views, boolean isDark) {
        int ink = isDark ? 0xFFD7E3DC : 0xFF1B2922;
        int muted = isDark ? 0xFF8EB09F : 0xFF4C6256;
        int zhColor = isDark ? 0xFFFF8A7A : 0xFFC81E1E;
        int jaColor = isDark ? 0xFF69C4DC : 0xFF12576B;
        int primaryFg = isDark ? 0xFF0A1A13 : 0xFFF5FAF7;
        int btnBg = isDark ? R.drawable.widget_btn_bg_dark : R.drawable.widget_btn_bg_light;
        int primaryBg = isDark ? R.drawable.widget_primary_btn_bg_dark : R.drawable.widget_primary_btn_bg_light;

        views.setTextColor(R.id.txt_meta, muted);
        views.setTextColor(R.id.txt_due, zhColor);
        views.setTextColor(R.id.txt_zh, zhColor);
        views.setTextColor(R.id.txt_p, muted);
        views.setTextColor(R.id.txt_ja, jaColor);
        views.setTextColor(R.id.txt_r, muted);
        views.setTextColor(R.id.txt_meaning, ink);
        views.setTextColor(R.id.txt_example, muted);
        views.setTextColor(R.id.btn_reveal, ink);
        views.setInt(R.id.btn_reveal, "setBackgroundResource", btnBg);
        views.setTextColor(R.id.btn_remembered, primaryFg);
        views.setInt(R.id.btn_remembered, "setBackgroundResource", primaryBg);
        views.setTextColor(R.id.btn_next, ink);
        views.setInt(R.id.btn_next, "setBackgroundResource", btnBg);
    }

    private static PendingIntent broadcastPi(Context ctx, String action, int reqCode) {
        Intent intent = new Intent(ctx, LockscreenStudyReceiver.class);
        intent.setAction(action);
        return PendingIntent.getBroadcast(
            ctx, reqCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
