package app.hankan.study;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

public class HankanWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (WidgetStore.maybeAutoRotate(context)) {
            HankanCompactWidgetProvider.refreshAll(context);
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
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, HankanWidgetProvider.class));
            return ids != null && ids.length > 0;
        } catch (Throwable ignored) {
            return false;
        }
    }

    public static void refreshAll(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            if (mgr == null) return;
            ComponentName cn = new ComponentName(ctx, HankanWidgetProvider.class);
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
        RemoteViews views = new RemoteViews(ctx.getPackageName(), R.layout.widget_hankan_4x2);

        JSONObject card = WidgetStore.getCurrentCard(ctx);
        String zhWord = card != null ? card.optString("zh", "") : "";

        views.setOnClickPendingIntent(
            R.id.widget_card_body,
            WidgetStore.buildOpenWordPendingIntent(ctx, zhWord, 200)
        );

        if (card == null) {
            views.setTextViewText(R.id.txt_zh, "Hankan");
            views.setTextViewText(R.id.txt_p, "");
            views.setViewVisibility(R.id.row_ja, View.GONE);
            views.setTextViewText(R.id.txt_meaning, "Mở Hankan để đồng bộ từ vựng");
            views.setViewVisibility(R.id.txt_example, View.GONE);
            mgr.updateAppWidget(widgetId, views);
            return;
        }

        String zh = card.optString("zh", "");
        String p = card.optString("p", "");
        String ja = card.optString("ja", "");
        String r = card.optString("r", "");
        String m = card.optString("m", "");
        String example = card.optString("example", "");

        views.setTextViewText(R.id.txt_zh, zh);
        views.setTextViewText(R.id.txt_p, p.isEmpty() ? "" : "[" + p + "]");

        if (ja.isEmpty()) {
            views.setViewVisibility(R.id.row_ja, View.GONE);
        } else {
            views.setViewVisibility(R.id.row_ja, View.VISIBLE);
            views.setTextViewText(R.id.txt_ja, ja);
            views.setTextViewText(R.id.txt_r, (r.isEmpty() || r.equals(ja)) ? "" : "[" + r + "]");
        }

        views.setTextViewText(R.id.txt_meaning, m);

        if (!example.isEmpty()) {
            views.setViewVisibility(R.id.txt_example, View.VISIBLE);
            views.setTextViewText(R.id.txt_example, example);
        } else {
            views.setViewVisibility(R.id.txt_example, View.GONE);
        }

        mgr.updateAppWidget(widgetId, views);
    }
}
