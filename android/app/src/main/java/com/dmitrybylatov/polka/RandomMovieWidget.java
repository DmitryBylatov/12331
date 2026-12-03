package com.dmitrybylatov.polka;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

import org.json.JSONObject;

public class RandomMovieWidget extends AppWidgetProvider {
    static final String ACTION_REFRESH = "com.dmitrybylatov.polka.REFRESH_RANDOM";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int id : appWidgetIds) manager.updateAppWidget(id, build(context, id));
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (ACTION_REFRESH.equals(intent.getAction())) {
            updateAll(context);
            return;
        }
        super.onReceive(context, intent);
    }

    static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, RandomMovieWidget.class));
        for (int id : ids) manager.updateAppWidget(id, build(context, id));
    }

    private static RemoteViews build(Context context, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_random);
        JSONObject film = WidgetStore.pickFilm(context);

        if (film == null) {
            views.setTextViewText(R.id.widget_random_title, "Откройте Полку");
            views.setTextViewText(R.id.widget_random_meta, "Добавьте произведения в коллекцию");
            views.setOnClickPendingIntent(R.id.widget_random_root,
                    WidgetStore.openUri(context, "polka://list/all", 7001));
        } else {
            String title = film.optString("title", "Без названия");
            String year = film.optString("year", "");
            String type = WidgetStore.typeLabel(film.optString("type", "film"));
            String meta = year.isEmpty() ? type : year + " · " + type;
            String id = film.optString("id", "");
            views.setTextViewText(R.id.widget_random_title, title);
            views.setTextViewText(R.id.widget_random_meta, meta);
            int request = 7002 + Math.abs(id.hashCode() % 100000);
            views.setOnClickPendingIntent(R.id.widget_random_root,
                    WidgetStore.openUri(context, "polka://film/" + id, request));
        }

        Intent refresh = new Intent(context, RandomMovieWidget.class);
        refresh.setAction(ACTION_REFRESH);
        PendingIntent refreshPending = PendingIntent.getBroadcast(
                context, 7000, refresh,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_random_refresh, refreshPending);
        return views;
    }
}
