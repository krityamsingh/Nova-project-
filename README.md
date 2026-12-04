# NOVA Home

NOVA combines a spatial smart-home dashboard with an interactive 3D Product Studio. Both pages run directly in a browser with no install or build step.

```sh
python3 -m http.server 4173
```

Open [NOVA Home](http://localhost:4173) for the room dashboard or [NOVA Product Studio](http://localhost:4173/products.html) to explore all ten devices.

- Select a room tab to enter its full-screen interior. Use **Dashboard** to return to that room's controls, or **Full screen** to hide the browser chrome where supported.
- Click an item in any room to see its 3D preview and controls, or use **Show all items** to search fixtures, decor, furniture and placed NOVA devices. Drag the room photo to reach cropped areas. Add `?hotspots` to draw the source-image polygons.
- Drag the thermostat dial or use its arrow keys. Drag the brightness slider to dim the background.
- Activate a scene to adjust the lights and climate and start music.
- Select **NOVA Hub** to try device controls or open a product in the Studio.
- The Studio supports product rotation, finishes, pack sizes, and keyboard navigation.
- Add `?rec` to the dashboard URL to show the recording cursor and step the background video.

Device controls use browser-local demo state. The camera tiles use the supplied video and stills. The music player uses synthesized ambient demo audio.
