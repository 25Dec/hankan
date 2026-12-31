package app.hankan.study;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;

public class HankanLargeWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (WidgetStore.maybeAutoRotate(context)) {
            HankanWidgetProvider.refreshAll(context);
            HankanCompactWidgetProvider.refreshAll(context);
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
            int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, HankanLargeWidgetProvider.class));
            return ids != null && ids.length > 0;
        } catch (Throwable ignored) {
            return false;
        }
    }

    public static void refreshAll(Context ctx) {
        try {
            AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
            if (mgr == null) return;
            ComponentName cn = new ComponentName(ctx, HankanLargeWidgetProvider.class);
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
        RemoteViews views = new RemoteViews(ctx.getPackageName(), R.layout.widget_hankan_6x4);

        JSONObject card = WidgetStore.getCurrentCard(ctx);
        String zhWord = card != null ? card.optString("zh", "") : "";

        views.setOnClickPendingIntent(
            R.id.widget_large_body,
            WidgetStore.buildOpenWordPendingIntent(ctx, zhWord, 400)
        );

        if (card == null) {
            views.setTextViewText(R.id.txt_large_zh, "Hankan");
            views.setTextViewText(R.id.txt_large_p, "");
            views.setViewVisibility(R.id.row_large_ja, View.GONE);
            views.setTextViewText(R.id.txt_large_meaning, "Mở Hankan để đồng bộ từ vựng");
            views.setViewVisibility(R.id.txt_large_example, View.GONE);
            views.setViewVisibility(R.id.txt_large_warn, View.GONE);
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

        views.setTextViewText(R.id.txt_large_zh, zh);
        views.setTextViewText(R.id.txt_large_p, p.isEmpty() ? "" : "[" + p + "]");

        if (ja.isEmpty()) {
            views.setViewVisibility(R.id.row_large_ja, View.GONE);
        } else {
            views.setViewVisibility(R.id.row_large_ja, View.VISIBLE);
            views.setTextViewText(R.id.txt_large_ja, ja);
            views.setTextViewText(R.id.txt_large_r, (r.isEmpty() || r.equals(ja)) ? "" : "[" + r + "]");
        }

        views.setTextViewText(R.id.txt_large_meaning, m);

        if (!example.isEmpty()) {
            views.setViewVisibility(R.id.txt_large_example, View.VISIBLE);
            views.setTextViewText(R.id.txt_large_example, example);
        } else {
            views.setViewVisibility(R.id.txt_large_example, View.GONE);
        }

        if ("false_friend".equals(kind)) {
            views.setViewVisibility(R.id.txt_large_warn, View.VISIBLE);
            views.setTextViewText(R.id.txt_large_warn, "Bẫy chữ" + (note.isEmpty() ? "" : ": " + note));
        } else {
            views.setViewVisibility(R.id.txt_large_warn, View.GONE);
        }

        mgr.updateAppWidget(widgetId, views);
    }
}
