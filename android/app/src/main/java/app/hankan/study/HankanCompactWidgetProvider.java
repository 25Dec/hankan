package app.hankan.study;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.widget.RemoteViews;
import org.json.JSONObject;

public class HankanCompactWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (WidgetStore.maybeAutoRotate(context)) {
            HankanWidgetProvider.refreshAll(context);
            HankanLargeWidgetProvider.refreshAll(context);
            if (WidgetStore.isLockscreenEnabled(context) || WidgetStore.isRemindOnScreenOn(context)) {
                LockscreenStudyHelper.showOrUpdate(context, false);
            }
        }
        if (appWidgetIds == null) return;
        for (int appWidgetId : appWidgetIds) {
            updateOne(context, appWidgetManager, appWidgetId);
        }
    }

    public static boolean hasWidgets(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            if (mgr == null) return false;
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, HankanCompactWidgetProvider.class));
            return ids != null && ids.length > 0;
        } catch (Throwable ignored) {
            return false;
        }
    }

    public static void refreshAll(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            if (mgr == null) return;
            ComponentName cn = new ComponentName(ctx, HankanCompactWidgetProvider.class);
            int[] ids = mgr.getAppWidgetIds(cn);
            if (ids == null) return;
            for (int id : ids) {
                updateOne(ctx, mgr, id);
            }
        } catch (Throwable ignored) {
        }
    }

    private static void updateOne(Context ctx, AppWidgetManager mgr, int widgetId) {
        try {
            updateOneInternal(ctx, mgr, widgetId);
        } catch (Throwable ignored) {
        }
    }

    private static void updateOneInternal(Context ctx, AppWidgetManager mgr, int widgetId) {
        RemoteViews views = new RemoteViews(ctx.getPackageName(), R.layout.widget_hankan_4x1);

        JSONObject card = WidgetStore.getCurrentCard(ctx);
        String zhWord = card != null ? card.optString("zh", "") : "";

        views.setOnClickPendingIntent(
            R.id.compact_body,
            WidgetStore.buildOpenWordPendingIntent(ctx, zhWord, 300)
        );

        if (card == null) {
            views.setTextViewText(R.id.txt_compact_pair, "Mở Hankan để đồng bộ");
            views.setTextViewText(R.id.txt_compact_meaning, "HSK 1–6 ↔ JLPT N5–N2");
        } else {
            String zh = card.optString("zh", "");
            String p = card.optString("p", "");
            String ja = card.optString("ja", "");
            String r = card.optString("r", "");
            String m = card.optString("m", "");
            String zhPart = p.isEmpty() ? zh : zh + " [" + p + "]";
            String jaPart = ja.isEmpty() ? "" : ((r.isEmpty() || r.equals(ja)) ? ja : ja + " [" + r + "]");
            String pair = jaPart.isEmpty() ? zhPart : zhPart + "  ↔  " + jaPart;
            views.setTextViewText(R.id.txt_compact_pair, pair);
            views.setTextViewText(R.id.txt_compact_meaning, m);
        }

        mgr.updateAppWidget(widgetId, views);
    }
}
