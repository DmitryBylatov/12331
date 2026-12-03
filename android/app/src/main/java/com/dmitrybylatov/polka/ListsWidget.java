package com.dmitrybylatov.polka;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.widget.RemoteViews;

public class ListsWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int id : appWidgetIds) manager.updateAppWidget(id, build(context, id));
    }

    static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, ListsWidget.class));
        for (int id : ids) manager.updateAppWidget(id, build(context, id));
    }

    private static RemoteViews build(Context context, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_lists);
        views.setTextViewText(R.id.widget_lists_watched, String.valueOf(WidgetStore.count(context, "watched")));
        views.setTextViewText(R.id.widget_lists_waitlist, String.valueOf(WidgetStore.count(context, "waitlist")));
        views.setTextViewText(R.id.widget_lists_good, String.valueOf(WidgetStore.count(context, "good")));
        views.setTextViewText(R.id.widget_lists_trash, String.valueOf(WidgetStore.count(context, "trash")));

        views.setOnClickPendingIntent(R.id.widget_lists_watched_cell,
                WidgetStore.openUri(context, "polka://list/watched", 7201));
        views.setOnClickPendingIntent(R.id.widget_lists_waitlist_cell,
                WidgetStore.openUri(context, "polka://list/waitlist", 7202));
        views.setOnClickPendingIntent(R.id.widget_lists_good_cell,
                WidgetStore.openUri(context, "polka://list/good", 7203));
        views.setOnClickPendingIntent(R.id.widget_lists_trash_cell,
                WidgetStore.openUri(context, "polka://list/trash", 7204));
        views.setOnClickPendingIntent(R.id.widget_lists_root,
                WidgetStore.openUri(context, "polka://list/all", 7200));
        return views;
    }
}
