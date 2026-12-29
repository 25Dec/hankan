package app.hankan.study;

import android.Manifest;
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
    public static final String CHANNEL_ID = "hankan_lockscreen_study";
    public static final int NOTIFICATION_ID = 7001;

    private LockscreenStudyHelper() {}

    public static void ensureChannel(Context ctx) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(
                CHANNEL_ID,
                "Học từ vựng trên màn hình khóa",
                NotificationManager.IMPORTANCE_LOW
            );
            ch.setDescription("Hiển thị thẻ từ vựng song ngữ HSK ↔ JLPT im lặng trên màn hình khóa");
            ch.setLockscreenVisibility(NotificationCompat.VISIBILITY_PUBLIC);
            ch.setSound(null, null);
            ch.enableVibration(false);
            NotificationManager nm = ctx.getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    public static void cancel(Context ctx) {
        NotificationManagerCompat.from(ctx).cancel(NOTIFICATION_ID);
    }

    public static void showOrUpdate(Context ctx, boolean forceShow) {
        if (!forceShow && !WidgetStore.isLockscreenEnabled(ctx)) {
            cancel(ctx);
            return;
        }
        if (!forceShow && WidgetStore.isQuietHoursNow(ctx)) {
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
                return;
            }
        }

        JSONObject card = WidgetStore.getCurrentCard(ctx);
        if (card == null) return;

        ensureChannel(ctx);

        String zh = card.optString("zh", "");
        String p = card.optString("p", "");
        String ja = card.optString("ja", "");
        String r = card.optString("r", "");
        String m = card.optString("m", "");
        String kind = card.optString("kind", "");
        String note = card.optString("note", "");
        String hskLevel = card.optString("hskLevel", "HSK");
        String jlptLevel = card.optString("jlptLevel", "");
        int dueCount = WidgetStore.getDueCount(ctx);
        boolean revealed = WidgetStore.isMeaningRevealed(ctx);

        String title = ja.isEmpty()
            ? zh + " (" + p + ")"
            : zh + " (" + p + ")  ↔  " + ja + (r.isEmpty() ? "" : " (" + r + ")");

        StringBuilder body = new StringBuilder();
        if (revealed) {
            body.append(m);
            if ("false_friend".equals(kind)) {
                body.append("\n⚠ Bẫy chữ");
                if (!note.isEmpty()) body.append(": ").append(note);
            }
        } else {
            body.append("Bấm \"Hiện nghĩa\" để tự kiểm tra trí nhớ");
        }

        String subText = hskLevel + (jlptLevel.isEmpty() ? "" : " · " + jlptLevel)
            + (dueCount > 0 ? " · " + dueCount + " đến hạn" : "");

        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPi = PendingIntent.getActivity(
            ctx,
            100,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(ctx, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(revealed ? m : "Bấm \"Hiện nghĩa\" để xem đáp án")
            .setSubText(subText)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body.toString()))
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOnlyAlertOnce(true)
            .setSilent(true)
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
            );

        NotificationManagerCompat.from(ctx).notify(NOTIFICATION_ID, builder.build());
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
