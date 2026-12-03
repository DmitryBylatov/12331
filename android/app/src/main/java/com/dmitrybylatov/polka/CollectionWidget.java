package com.dmitrybylatov.polka;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.widget.RemoteViews;

public class CollectionWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int id : appWidgetIds) manager.updateAppWidget(id, build(context, id));
    }

    static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, CollectionWidget.class));
        for (int id : ids) manager.updateAppWidget(id, build(context, id));
    }

    private static RemoteViews build(Context context, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_collection);
        int[] counts = WidgetStore.collectionCounts(context);
        views.setTextViewText(R.id.widget_collection_total, WidgetStore.totalLabel(counts[4]));
        views.setTextViewText(R.id.widget_collection_films, String.valueOf(counts[0]));
        views.setTextViewText(R.id.widget_collection_series, String.valueOf(counts[1]));
        views.setTextViewText(R.id.widget_collection_cartoons, String.valueOf(counts[2]));
        views.setTextViewText(R.id.widget_collection_anime, String.valueOf(counts[3]));
        views.setOnClickPendingIntent(R.id.widget_collection_root,
                WidgetStore.openUri(context, "polka://list/all", 7101));
        return views;
    }
}
