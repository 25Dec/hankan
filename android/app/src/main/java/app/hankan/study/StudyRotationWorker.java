package app.hankan.study;

import android.content.Context;
import androidx.annotation.NonNull;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.util.concurrent.TimeUnit;

public class StudyRotationWorker extends Worker {
    private static final String WORK_NAME = "hankan_study_rotation";

    public StudyRotationWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        try {
            Context ctx = getApplicationContext();
            if (!WidgetStore.isQuietHoursNow(ctx)) {
                WidgetStore.advanceCard(ctx);
                HankanWidgetProvider.refreshAll(ctx);
                HankanCompactWidgetProvider.refreshAll(ctx);
                HankanLargeWidgetProvider.refreshAll(ctx);
                if (WidgetStore.isLockscreenEnabled(ctx) || WidgetStore.isRemindOnScreenOn(ctx)) {
                    LockscreenStudyHelper.showOrUpdate(ctx, false);
                }
            }
        } catch (Throwable ignored) {
            // Never crash the app process from a periodic background worker
        }
        return Result.success();
    }

    public static void schedule(Context ctx, int intervalMinutes) {
        try {
            long clamped = Math.max(15, intervalMinutes);
            PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(
                StudyRotationWorker.class,
                clamped,
                TimeUnit.MINUTES
            ).build();
            WorkManager.getInstance(ctx.getApplicationContext())
                .enqueueUniquePeriodicWork(WORK_NAME, ExistingPeriodicWorkPolicy.UPDATE, req);
        } catch (Exception ignored) {
        }
    }

    public static void cancel(Context ctx) {
        try {
            WorkManager.getInstance(ctx.getApplicationContext()).cancelUniqueWork(WORK_NAME);
        } catch (Exception ignored) {
        }
    }
}
