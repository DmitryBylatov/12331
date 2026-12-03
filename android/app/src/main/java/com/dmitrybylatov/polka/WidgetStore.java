package com.dmitrybylatov.polka;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Random;

final class WidgetStore {
    private static final String PREFS = "polka_widgets";
    private static final String FILMS_JSON = "films_json";
    private static final String LAST_FILM = "last_film_id";

    private WidgetStore() {}

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static void save(Context context, int films, int series, int cartoons, int anime, int total,
                     int watched, int waitlist, int good, int trash, String filmsJson) {
        prefs(context).edit()
                .putInt("films", films)
                .putInt("series", series)
                .putInt("cartoons", cartoons)
                .putInt("anime", anime)
                .putInt("total", total)
                .putInt("watched", watched)
                .putInt("waitlist", waitlist)
                .putInt("good", good)
                .putInt("trash", trash)
                .putString(FILMS_JSON, filmsJson == null ? "[]" : filmsJson)
                .apply();
    }

    static int count(Context context, String key) {
        return prefs(context).getInt(key, 0);
    }

    static JSONArray loadFilms(Context context) {
        String raw = prefs(context).getString(FILMS_JSON, null);
        if (raw != null) {
            try {
                return new JSONArray(raw);
            } catch (Exception ignored) {}
        }
        try {
            return new JSONArray(readAsset(context, "widget_films.json"));
        } catch (Exception ignored) {
            return new JSONArray();
        }
    }

    static JSONObject pickFilm(Context context) {
        JSONArray films = loadFilms(context);
        if (films.length() == 0) return null;
        String last = prefs(context).getString(LAST_FILM, "");
        int index = new Random().nextInt(films.length());
        for (int attempt = 0; attempt < 6 && films.length() > 1; attempt++) {
            String candidate = films.optJSONObject(index) == null ? "" : films.optJSONObject(index).optString("id", "");
            if (!candidate.equals(last)) break;
            index = new Random().nextInt(films.length());
        }
        JSONObject film = films.optJSONObject(index);
        if (film != null) prefs(context).edit().putString(LAST_FILM, film.optString("id", "")).apply();
        return film;
    }

    static int[] collectionCounts(Context context) {
        SharedPreferences p = prefs(context);
        if (p.contains("total")) {
            return new int[]{
                    p.getInt("films", 0), p.getInt("series", 0),
                    p.getInt("cartoons", 0), p.getInt("anime", 0),
                    p.getInt("total", 0)
            };
        }
        int[] out = new int[]{0, 0, 0, 0, 0};
        JSONArray films = loadFilms(context);
        for (int i = 0; i < films.length(); i++) {
            JSONObject film = films.optJSONObject(i);
            if (film == null) continue;
            switch (film.optString("type", "film")) {
                case "series": out[1]++; break;
                case "cartoon": out[2]++; break;
                case "anime": out[3]++; break;
                default: out[0]++;
            }
        }
        out[4] = out[0] + out[1] + out[2] + out[3];
        return out;
    }

    static String typeLabel(String type) {
        switch (type) {
            case "series": return "сериал";
            case "cartoon": return "мультфильм";
            case "anime": return "аниме";
            default: return "фильм";
        }
    }

    static String plural(int n, String one, String few, String many) {
        int a = Math.abs(n) % 100;
        int b = a % 10;
        if (a > 10 && a < 20) return many;
        if (b > 1 && b < 5) return few;
        if (b == 1) return one;
        return many;
    }

    static String totalLabel(int n) {
        return n + " " + plural(n, "название", "названия", "названий");
    }

    static PendingIntent openUri(Context context, String uri, int requestCode) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction(Intent.ACTION_VIEW);
        intent.setData(Uri.parse(uri));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(
                context, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    static void updateAll(Context context) {
        RandomMovieWidget.updateAll(context);
        CollectionWidget.updateAll(context);
        ListsWidget.updateAll(context);
    }

    private static String readAsset(Context context, String name) {
        try (InputStream input = context.getAssets().open(name)) {
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int read;
            while ((read = input.read(buffer)) != -1) output.write(buffer, 0, read);
            return new String(output.toByteArray(), StandardCharsets.UTF_8);
        } catch (Exception ignored) {
            return "[]";
        }
    }
}
