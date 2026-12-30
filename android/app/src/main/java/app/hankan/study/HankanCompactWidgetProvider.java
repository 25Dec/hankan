package app.hankan.study;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import org.json.JSONObject;

public class HankanCompactWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateOne(context, appWidgetManager, appWidgetId);
        }
    }

    public static void refreshAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        ComponentName cn = new ComponentName(ctx, HankanCompactWidgetProvider.class);
        int[] ids = mgr.getAppWidgetIds(cn);
        for (int id : ids) {
            updateOne(ctx, mgr, id);
        }
    }

    private static void updateOne(Context ctx, AppWidgetManager mgr, int widgetId) {
        RemoteViews views = new RemoteViews(ctx.getPackageName(), R.layout.widget_hankan_4x1);
        boolean isDark = WidgetStore.applyWidgetBg(ctx, views);
        int ink = isDark ? 0xFFDADADA : 0xFF222222;
        int muted = isDark ? 0xFF9A9F9C : 0xFF5F6B64;
        int btnBg = isDark ? R.drawable.widget_btn_bg_dark : R.drawable.widget_btn_bg_light;
        views.setTextColor(R.id.txt_compact_pair, ink);
        views.setTextColor(R.id.txt_compact_meaning, muted);
        views.setTextColor(R.id.btn_compact_next, ink);
        views.setInt(R.id.btn_compact_next, "setBackgroundResource", btnBg);

        JSONObject card = WidgetStore.getCurrentCard(ctx);
        String zhWord = card != null ? card.optString("zh", "") : "";

        views.setOnClickPendingIntent(
            R.id.compact_body,
            WidgetStore.buildOpenWordPendingIntent(ctx, zhWord, 300)
        );

        Intent nextIntent = new Intent(ctx, LockscreenStudyReceiver.class);
        nextIntent.setAction(LockscreenStudyReceiver.ACTION_NEXT);
        PendingIntent nextPi = PendingIntent.getBroadcast(
            ctx, 301, nextIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.btn_compact_next, nextPi);

        if (card == null) {
            views.setTextViewText(R.id.txt_compact_pair, "Mở Hankan để đồng bộ");
            views.setTextViewText(R.id.txt_compact_meaning, "HSK 1–6 ↔ JLPT N5–N2");
        } else {
            String zh = card.optString("zh", "");
            String p = card.optString("p", "");
            String ja = card.optString("ja", "");
            String r = card.optString("r", "");
            String m = card.optString("m", "");
            String pair = ja.isEmpty()
                ? zh + " (" + p + ")"
                : zh + " (" + p + ")  ↔  " + ja + (r.isEmpty() ? "" : " (" + r + ")");
            views.setTextViewText(R.id.txt_compact_pair, pair);
            views.setTextViewText(R.id.txt_compact_meaning, m);
        }

        mgr.updateAppWidget(widgetId, views);
    }
}
