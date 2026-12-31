package app.hankan.study;

import android.Manifest;
import android.content.Context;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "HankanWidgetBridge",
    permissions = {
        @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
    }
)
public class HankanWidgetPlugin extends Plugin {

    @PluginMethod
    public void syncQueue(PluginCall call) {
        Context rawCtx = getContext();
        if (rawCtx == null) {
            call.reject("Context unavailable");
            return;
        }
        Context ctx = rawCtx.getApplicationContext();
        String cardsJson = call.getString("cardsJson", "[]");
        int dueCount = call.getInt("dueCount", 0);
        String settingsJson = call.getString("settingsJson", "{}");

        WidgetStore.saveQueue(ctx, cardsJson, dueCount, settingsJson);
        HankanWidgetProvider.refreshAll(ctx);
        HankanCompactWidgetProvider.refreshAll(ctx);
        HankanLargeWidgetProvider.refreshAll(ctx);

        boolean needsWorker =
            WidgetStore.isLockscreenEnabled(ctx)
                || WidgetStore.isRemindOnScreenOn(ctx)
                || HankanWidgetProvider.hasWidgets(ctx)
                || HankanCompactWidgetProvider.hasWidgets(ctx)
                || HankanLargeWidgetProvider.hasWidgets(ctx);

        if (needsWorker) {
            StudyRotationWorker.schedule(ctx, WidgetStore.getIntervalMinutes(ctx));
        } else {
            StudyRotationWorker.cancel(ctx);
        }

        ScreenOnStudyService.syncState(ctx);

        if (WidgetStore.isLockscreenEnabled(ctx) || WidgetStore.isRemindOnScreenOn(ctx)) {
            LockscreenStudyHelper.showOrUpdate(ctx, false);
        } else {
            LockscreenStudyHelper.cancel(ctx);
        }
        call.resolve();
    }

    @PluginMethod
    public void consumePendingGrades(PluginCall call) {
        Context rawCtx = getContext();
        if (rawCtx == null) {
            call.reject("Context unavailable");
            return;
        }
        String gradesJson = WidgetStore.consumePendingGrades(rawCtx.getApplicationContext());
        JSObject ret = new JSObject();
        ret.put("gradesJson", gradesJson);
        call.resolve(ret);
    }

    @PluginMethod
    public void consumePendingOpenWord(PluginCall call) {
        Context rawCtx = getContext();
        if (rawCtx == null) {
            call.reject("Context unavailable");
            return;
        }
        String word = WidgetStore.consumePendingOpenWord(rawCtx.getApplicationContext());
        JSObject ret = new JSObject();
        ret.put("word", word);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            JSObject ret = new JSObject();
            ret.put("granted", true);
            call.resolve(ret);
            return;
        }
        if (getPermissionState("notifications") == PermissionState.GRANTED) {
            JSObject ret = new JSObject();
            ret.put("granted", true);
            call.resolve(ret);
            return;
        }
        requestPermissionForAlias("notifications", call, "notificationPermCallback");
    }

    @PermissionCallback
    private void notificationPermCallback(PluginCall call) {
        boolean granted = getPermissionState("notifications") == PermissionState.GRANTED;
        JSObject ret = new JSObject();
        ret.put("granted", granted);
        call.resolve(ret);
    }

    @PluginMethod
    public void showLockscreenNow(PluginCall call) {
        Context rawCtx = getContext();
        if (rawCtx == null) {
            call.reject("Context unavailable");
            return;
        }
        LockscreenStudyHelper.showOrUpdate(rawCtx.getApplicationContext(), true);
        call.resolve();
    }
}
