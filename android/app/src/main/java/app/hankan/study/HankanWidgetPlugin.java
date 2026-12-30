package app.hankan.study;

import android.Manifest;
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
        String cardsJson = call.getString("cardsJson", "[]");
        int dueCount = call.getInt("dueCount", 0);
        String settingsJson = call.getString("settingsJson", "{}");

        WidgetStore.saveQueue(getContext(), cardsJson, dueCount, settingsJson);
        HankanWidgetProvider.refreshAll(getContext());
        HankanCompactWidgetProvider.refreshAll(getContext());
        HankanLargeWidgetProvider.refreshAll(getContext());

        if (WidgetStore.isLockscreenEnabled(getContext())) {
            StudyRotationWorker.schedule(getContext(), WidgetStore.getIntervalMinutes(getContext()));
            LockscreenStudyHelper.showOrUpdate(getContext(), false);
        } else {
            StudyRotationWorker.schedule(getContext(), WidgetStore.getIntervalMinutes(getContext()));
            LockscreenStudyHelper.cancel(getContext());
        }
        call.resolve();
    }

    @PluginMethod
    public void consumePendingGrades(PluginCall call) {
        String gradesJson = WidgetStore.consumePendingGrades(getContext());
        JSObject ret = new JSObject();
        ret.put("gradesJson", gradesJson);
        call.resolve(ret);
    }

    @PluginMethod
    public void consumePendingOpenWord(PluginCall call) {
        String word = WidgetStore.consumePendingOpenWord(getContext());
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
        LockscreenStudyHelper.showOrUpdate(getContext(), true);
        call.resolve();
    }
}
