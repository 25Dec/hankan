package app.hankan.study;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import org.json.JSONObject;

public final class LockscreenStudyHelper {
    public static final String CHANNEL_ID = "hankan_lockscreen_study_v2";
    public static final int NOTIFICATION_ID = 7001;

    private LockscreenStudyHelper() {}

    public static void ensureChannel(Context ctx) {
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        if (nm == null) return;
        // Remove legacy IMPORTANCE_LOW channel once if still present
        if (nm.getNotificationChannel("hankan_lockscreen_study") != null) {
            nm.deleteNotificationChannel("hankan_lockscreen_study");
        }
        NotificationChannel ch = new NotificationChannel(
            CHANNEL_ID,
            "Học từ vựng trên màn hình khóa",
            NotificationManager.IMPORTANCE_DEFAULT
        );
        ch.setDescription("Hiển thị đầy đủ thẻ từ vựng song ngữ HSK ↔ JLPT im lặng trên màn hình khóa");
        ch.setLockscreenVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        ch.setSound(null, null);
        ch.enableVibration(false);
        nm.createNotificationChannel(ch);
    }

    public static boolean hasNotificationPermission(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true;
        return ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED;
    }

    public static void cancel(Context ctx) {
        try {
            NotificationManagerCompat.from(ctx).cancel(NOTIFICATION_ID);
        } catch (Exception ignored) {
        }
    }

    public static Notification buildNotification(Context ctx, boolean forceFallback) {
        ensureChannel(ctx);
        JSONObject card = WidgetStore.getCurrentCard(ctx);
        if (card == null) {
            if (!forceFallback) return null;
            PendingIntent openPi = WidgetStore.buildOpenWordPendingIntent(ctx, "", 100);
            return new NotificationCompat.Builder(ctx, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_hankan)
                .setContentTitle("Hankan · HSK ↔ JLPT")
                .setContentText("Mở ứng dụng Hankan để đồng bộ từ vựng")
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setSilent(true)
                .setContentIntent(openPi)
                .build();
        }

        String zh = card.optString("zh", "");
        String p = card.optString("p", "");
        String ja = card.optString("ja", "");
        String r = card.optString("r", "");
        String m = card.optString("m", "");
        String example = card.optString("example", "");
        String kind = card.optString("kind", "");
        String note = card.optString("note", "");
        String hskLevel = card.optString("hskLevel", "HSK");
        String jlptLevel = card.optString("jlptLevel", "");
        int dueCount = WidgetStore.getDueCount(ctx);
        boolean revealed = WidgetStore.isMeaningRevealed(ctx);

        String title = ja.isEmpty() ? zh : zh + "  ↔  " + ja;
        String readingLine = ja.isEmpty()
            ? p
            : p + (r.isEmpty() ? "" : "  ·  " + r);

        String collapsedText = revealed
            ? (readingLine.isEmpty() ? m : readingLine + " — " + m)
            : (readingLine.isEmpty() ? "Bấm \"Hiện nghĩa\" để kiểm tra" : readingLine);

        StringBuilder body = new StringBuilder();
        if (!readingLine.isEmpty()) {
            body.append(readingLine).append("\n");
        }
        if (revealed) {
            body.append(m);
            if (!example.isEmpty()) {
                body.append("\n").append(example);
            }
            if ("false_friend".equals(kind)) {
                body.append("\n⚠ Bẫy chữ");
                if (!note.isEmpty()) body.append(": ").append(note);
            }
        } else {
            body.append("Bấm \"Hiện nghĩa\" để tự kiểm tra trí nhớ");
        }

        String shortJlpt = jlptLevel.replace("JLPT ", "").trim();
        String subText = hskLevel + (shortJlpt.isEmpty() ? "" : " · " + shortJlpt)
            + (dueCount > 0 ? " · " + dueCount + " hạn" : "");

        PendingIntent openPi = WidgetStore.buildOpenWordPendingIntent(ctx, zh, 100);

        return new NotificationCompat.Builder(ctx, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_hankan)
            .setColor(0xFF156A46)
            .setContentTitle(title)
            .setContentText(collapsedText)
            .setSubText(subText)
            .setStyle(new NotificationCompat.BigTextStyle().setBigContentTitle(title).bigText(body.toString()))
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setWhen(System.currentTimeMillis())
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setOngoing(WidgetStore.isRemindOnScreenOn(ctx))
            .setContentIntent(openPi)
            .addAction(
                0,
                revealed ? "Ẩn nghĩa" : "Hiện nghĩa",
                actionPi(ctx, LockscreenStudyReceiver.ACTION_REVEAL, 101)
            )
            .addAction(
                0,
                "Đã nhớ",
                actionPi(ctx, LockscreenStudyReceiver.ACTION_REMEMBERED, 102)
            )
            .addAction(
                0,
                "Từ tiếp",
                actionPi(ctx, LockscreenStudyReceiver.ACTION_NEXT, 103)
            )
            .build();
    }

    public static void showOrUpdate(Context ctx, boolean forceShow) {
        if (!forceShow && !WidgetStore.isLockscreenEnabled(ctx) && !WidgetStore.isRemindOnScreenOn(ctx)) {
            cancel(ctx);
            return;
        }
        if (!forceShow && WidgetStore.isQuietHoursNow(ctx)) {
            return;
        }
        if (!hasNotificationPermission(ctx)) return;

        Notification notif = buildNotification(ctx, false);
        if (notif == null) return;
        try {
            NotificationManagerCompat.from(ctx).notify(NOTIFICATION_ID, notif);
        } catch (RuntimeException ignored) {
        }
    }

    public static void showScreenOnReminder(Context ctx) {
        if (!WidgetStore.isRemindOnScreenOn(ctx)) return;
        if (WidgetStore.isQuietHoursNow(ctx)) return;
        if (!hasNotificationPermission(ctx)) return;
        if (WidgetStore.isHideMeaningByDefault(ctx)) {
            WidgetStore.setRevealed(ctx, false);
        }
        Notification notif = buildNotification(ctx, false);
        if (notif == null) return;
        try {
            NotificationManagerCompat.from(ctx).notify(NOTIFICATION_ID, notif);
        } catch (RuntimeException ignored) {
        }
    }

    private static PendingIntent actionPi(Context ctx, String action, int reqCode) {
        Intent intent = new Intent(ctx, LockscreenStudyReceiver.class);
        intent.setAction(action);
        return PendingIntent.getBroadcast(
            ctx,
            reqCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
