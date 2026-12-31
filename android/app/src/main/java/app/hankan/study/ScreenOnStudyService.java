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
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;

public class ScreenOnStudyService extends Service {
    private static final long DEBOUNCE_MS = 5_000L;
    private static volatile boolean running = false;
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
            if (running) return;
            try {
                ContextCompat.startForegroundService(appCtx, svcIntent);
            } catch (Exception ignored) {
                // Android 12+ may throw ForegroundServiceStartNotAllowedException if app just backgrounded
            }
        } else if (running) {
            try {
                appCtx.stopService(svcIntent);
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        running = true;
        IntentFilter filter = new IntentFilter(Intent.ACTION_SCREEN_ON);
        ContextCompat.registerReceiver(this, screenOnReceiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED);
        receiverRegistered = true;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        try {
            Notification notif = LockscreenStudyHelper.buildNotification(this, true);
            if (notif != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                    startForeground(
                        LockscreenStudyHelper.NOTIFICATION_ID,
                        notif,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
                    );
                } else {
                    startForeground(LockscreenStudyHelper.NOTIFICATION_ID, notif);
                }
            }
        } catch (Exception e) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (!WidgetStore.isRemindOnScreenOn(this) || !LockscreenStudyHelper.hasNotificationPermission(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        // START_NOT_STICKY prevents Android 12+ from crashing on illegal background FGS auto-restart
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        running = false;
        if (receiverRegistered) {
            try {
                unregisterReceiver(screenOnReceiver);
            } catch (Exception ignored) {
            }
            receiverRegistered = false;
        }
        // Detach rather than remove notification 7001 if periodic lockscreen study is still enabled
        if (WidgetStore.isLockscreenEnabled(this)) {
            try {
                ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_DETACH);
            } catch (Exception ignored) {
            }
        }
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
