package com.dmitrybylatov.polka;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WidgetData")
public class WidgetDataPlugin extends Plugin {
    @PluginMethod
    public void update(PluginCall call) {
        JSObject counts = call.getObject("counts");
        if (counts == null) counts = new JSObject();
        WidgetStore.save(
                getContext(),
                counts.optInt("films", 0),
                counts.optInt("series", 0),
                counts.optInt("cartoons", 0),
                counts.optInt("anime", 0),
                counts.optInt("total", 0),
                counts.optInt("watched", 0),
                counts.optInt("waitlist", 0),
                counts.optInt("good", 0),
                counts.optInt("trash", 0),
                call.getString("films", "[]")
        );
        WidgetStore.updateAll(getContext());
        call.resolve();
    }
}
