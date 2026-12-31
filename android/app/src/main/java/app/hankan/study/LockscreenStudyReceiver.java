package app.hankan.study;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class LockscreenStudyReceiver extends BroadcastReceiver {
    public static final String ACTION_REVEAL = "app.hankan.study.ACTION_REVEAL";
    public static final String ACTION_REMEMBERED = "app.hankan.study.ACTION_REMEMBERED";
    public static final String ACTION_NEXT = "app.hankan.study.ACTION_NEXT";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        try {
            String action = intent.getAction();
            if (ACTION_REVEAL.equals(action)) {
                WidgetStore.toggleReveal(context);
            } else if (ACTION_REMEMBERED.equals(action)) {
                WidgetStore.markCurrentRemembered(context);
            } else if (ACTION_NEXT.equals(action)) {
                WidgetStore.advanceCard(context);
            } else {
                return;
            }
            HankanWidgetProvider.refreshAll(context);
            HankanCompactWidgetProvider.refreshAll(context);
            HankanLargeWidgetProvider.refreshAll(context);
            if (WidgetStore.isLockscreenEnabled(context) || WidgetStore.isRemindOnScreenOn(context)) {
                LockscreenStudyHelper.showOrUpdate(context, true);
            } else {
                LockscreenStudyHelper.cancel(context);
            }
        } catch (Throwable ignored) {
        }
    }
}
