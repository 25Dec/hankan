package app.hankan.study;

import android.app.Notification;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.SystemClock;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;

public class ScreenOnStudyService extends Service {
    private static final long DEBOUNCE_MS = 5_000L;
    private long lastScreenOnMs = 0L;
    private boolean receiverRegistered = false;

    private final BroadcastReceiver screenOnReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (intent == null || !Intent.ACTION_SCREEN_ON.equals(intent.getAction())) return;
            long now = SystemClock.elapsedRealtime();
            if (now - lastScreenOnMs < DEBOUNCE_MS) return;
            lastScreenOnMs = now;
            LockscreenStudyHelper.showScreenOnReminder(context.getApplicationContext());
        }
    };

    public static void syncState(Context ctx) {
        Context appCtx = ctx.getApplicationContext();
        Intent svcIntent = new Intent(appCtx, ScreenOnStudyService.class);
        if (WidgetStore.isRemindOnScreenOn(appCtx) && LockscreenStudyHelper.hasNotificationPermission(appCtx)) {
            ContextCompat.startForegroundService(appCtx, svcIntent);
        } else {
            appCtx.stopService(svcIntent);
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        IntentFilter filter = new IntentFilter(Intent.ACTION_SCREEN_ON);
        ContextCompat.registerReceiver(this, screenOnReceiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED);
        receiverRegistered = true;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (!WidgetStore.isRemindOnScreenOn(this) || !LockscreenStudyHelper.hasNotificationPermission(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        Notification notif = LockscreenStudyHelper.buildNotification(this, true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(
                LockscreenStudyHelper.NOTIFICATION_ID,
                notif,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            );
        } else {
            startForeground(LockscreenStudyHelper.NOTIFICATION_ID, notif);
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        if (receiverRegistered) {
            try {
                unregisterReceiver(screenOnReceiver);
            } catch (Exception ignored) {
            }
            receiverRegistered = false;
        }
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
