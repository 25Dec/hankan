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
        JSONObject card = WidgetStore.getCurrentCard(ctx);

        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPi = PendingIntent.getActivity(
            ctx, 300, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.compact_body, openPi);

        Intent nextIntent = new Intent(ctx, LockscreenStudyReceiver.class);
        nextIntent.setAction(LockscreenStudyReceiver.ACTION_NEXT);
        PendingIntent nextPi = PendingIntent.getBroadcast(
            ctx, 301, nextIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.btn_compact_next, nextPi);

        if (card == null) {
            views.setTextViewText(R.id.txt_compact_pair, "Mở Hankan để đồng bộ");
            views.setTextViewText(R.id.txt_compact_meaning, "HSK 1–6 ↔ JLPT N5–N3");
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
