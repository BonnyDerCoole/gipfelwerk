# GIPFELWERK – Mods

Mods sind Ordner im Ordner `mods/`. Jeder Mod braucht eine `mod.json` und kann optional eine JavaScript-Datei enthalten. Mods können neue Objekte, Gebiete, Pistenbeläge und Fahrwerte mitbringen und über eine kleine JS-API auf das Spiel zugreifen.

Im Spiel findest du die **Mod-Übersicht** im Hauptmenü unter „Mods“: aktivieren/deaktivieren, Funktionen ansehen, Fehlermeldungen lesen und mit „Neu laden“ den Ordner `mods/` neu einlesen. Schalter und Buttons aktiver Mods erscheinen im Spiel oben rechts in der Mod-Leiste.

## Aufbau

```
mods/
├─ README.md              diese Anleitung
├─ funpark-xl/            Beispiel-Mod
│  ├─ mod.json
│  └─ main.js
└─ polarkreis/            Beispiel-Mod
   ├─ mod.json
   └─ main.js
```

- `mods/<ordner>/mod.json` – Pflicht. Ohne gültige `mod.json` wird der Ordner ignoriert bzw. als Fehler angezeigt.
- `mods/<ordner>/main.js` (oder anderer Name) – optional, wird über `"entry": "main.js"` eingebunden.
- Ordner unter `mods/`, die keine `mod.json` enthalten, erscheinen nicht in der Übersicht.
- Aktivieren/Deaktivieren wird im Browser gespeichert (`gipfelwerk.mods.v1`), Schalterstellungen ebenfalls (`gipfelwerk.modToggles.v1`). Ist ein Mod noch nie umgeschaltet worden, gilt `"defaultEnabled"` (Standard: `true`).
- Neue oder geänderte Mods: im Menü **Mods → Neu laden** klicken. Im Entwicklungsmodus (`npm run dev`) und bei `npm start` wird `mods/` live gelesen; bei einem rein statischen Server mit `dist/` müssen Mods nach `dist/mods/` kopiert bzw. neu gebaut werden.

## Schnellstart: eigener Mod

`mods/mein-mod/mod.json`:

```json
{
  "id": "mein-mod",
  "name": "Mein Mod",
  "version": "1.0.0",
  "author": "Dein Name",
  "description": "Ein neues Objekt und ein Schalter.",
  "entry": "main.js",
  "defaultEnabled": true,
  "objects": [
    {
      "id": "riesenpilz",
      "name": "Riesenpilz",
      "icon": "🍄",
      "shape": "cone",
      "color": "#e94f37",
      "size": [2.0, 3.0, 2.0],
      "height": 3.2,
      "radius": 1.0,
      "collide": true
    }
  ],
  "ride": {
    "ski": { "turn": 1.1 }
  }
}
```

`mods/mein-mod/main.js`:

```js
// Wird beim Laden des Mods aufgerufen. Darf auch async sein.
export default function meinMod(api) {
  const { THREE } = api;

  api.addToggle({
    id: 'feiern',
    label: 'Feiermodus',
    value: false,
    onChange: (an) => api.notify(an ? 'Feiermodus an!' : 'Feiermodus aus.')
  });

  api.addButton({
    id: 'wink',
    icon: '👋',
    label: 'Hallo',
    onClick: () => api.notify(`Hallo vom Gipfel! Gerade ${api.game.worldData?.objects.length ?? 0} Objekte in der Welt.`)
  });

  api.on('place', ({ kind, object }) => {
    if (kind === 'object' && object.type === 'riesenpilz') {
      api.notify('Ein Riesenpilz! 🍄', 'success');
    }
  });
}
```

Danach im Hauptmenü „Mods → Neu laden“ (oder Seite neu laden) und den Mod aktivieren.

---

## `mod.json` – Referenz

### Allgemeine Felder

| Feld | Typ | Bedeutung |
|---|---|---|
| `id` | Text, Pflicht | Eindeutige Mod-ID: Buchstaben, Zahlen, `_`, `-`, 1–48 Zeichen |
| `name` | Text, Pflicht | Anzeigename |
| `version` | Text | z. B. `"1.0.0"` |
| `author` | Text | Autor (wird in der Übersicht angezeigt) |
| `description` | Text | Beschreibung (wird in der Übersicht angezeigt) |
| `entry` | Text | Dateiname der JS-Datei im Mod-Ordner, z. B. `"main.js"` |
| `defaultEnabled` | Wahrheitswert | Standard: `true` |

Doppelte IDs: Die erste Mod-ID gewinnt, weitere Mods mit derselben ID werden als Fehler markiert. Doppelte Objekt-, Gebiets- oder Belag-IDs werden übersprungen und als Warnung in der Mod-Übersicht angezeigt.

### `objects` – neue Objekte

Liste von Objekten. Jedes Objekt wird im Baumodus in der Palette unter „Mods“ angeboten und kann wie eingebaute Objekte gesetzt, verschoben, gedreht und gelöscht werden.

| Feld | Typ | Bedeutung |
|---|---|---|
| `id` | Text, Pflicht | Eindeutige ID des Objekttyps (1–48 Zeichen) |
| `name` | Text | Anzeigename in der Palette |
| `icon` | Text | Kurzes Emoji/Zeichen (bis 4 Zeichen), Standard `📦` |
| `shape` | Text | Form, siehe Liste unten (Standard `box`) |
| `color` | Hex-Farbe | Hauptfarbe, z. B. `"#e94f37"` |
| `size` | Zahl oder `[x, y, z]` | Größe in Metern (Standard `[2, 2, 2]`, begrenzt auf 0,05–30) |
| `height` | Zahl | Höhe für Platzierung/Kollision (Standard `size[1] * 2`, 0,2–30) |
| `radius` | Zahl | Kollisionsradius in Metern (Standard `max(size[0], size[2]) * 0.45`, 0,1–12) |
| `collide` | Wahrheitswert | Standard `true` (Kicker/Rampe sind nie Kollision) |
| `jump` | Zahl | Sprungfaktor für Airtime, 0,3–2,5 (Standard: Kicker 1,0, Rampe 0,72, sonst 0) |

**Verfügbare Formen (`shape`):**
`hut`, `lift`, `barrier`, `kicker`, `ramp`, `tree`, `lantern`, `flag`, `bench`, `cannon`, `torus`, `crystal`, `candy`, `igloo`, `snowman`, `arch`, `star`, `box`, `cone`, `sphere`, `cylinder`.

`lift` ist eine Zwei-Punkt-Form (zwei Stationen setzen); alle anderen werden mit einem Klick gesetzt. Formen wie `torus`, `crystal`, `candy`, `igloo`, `snowman`, `arch`, `star` sind als Mod-Bausteine gedacht; die eingebauten Objekt-IDs (`hut`, `tree`, `lantern` …) sind bereits belegt.

### `areas` – neue Gebiete

Liste von Gebieten. Sie erscheinen als Karten im Hauptmenü und in der Ortswahl. Koordinaten sind Meter (Welt ca. −220 bis +220), Höhen Meter. Alle `palette`- und `sky`-Felder sind optional und werden mit Standardwerten ergänzt.

| Feld | Typ | Bedeutung |
|---|---|---|
| `id` | Text, Pflicht | Eindeutige Gebiets-ID (1–48 Zeichen) |
| `name` | Text, Pflicht | Gebietsname |
| `subtitle` | Text | Kurzbeschreibung auf der Karte |
| `difficulty` | Text | z. B. `"Leicht"`, `"Mittel"`, `"Anspruchsvoll"` |
| `icon` | Text | Emoji auf der Karte |
| `seed` | Zahl | Zufallssamen für das Rauschgelände |
| `base` | Zahl | Grundhöhe in Metern |
| `amp` | Zahl | Stärke des Rauschens (stärker = wilder) |
| `freq` | Zahl | Frequenz des Rauschens (kleiner = weitere Hügel) |
| `octaves` | Zahl | Rauschenschichten (Standard 5) |
| `peaks` | Liste | Gipfel: `[{ "x": 0, "z": 0, "h": 60, "r": 50 }]` (Position, Höhe, Radius) |
| `crater` | Objekt oder `null` | Vulkankrater: `{ "x": 0, "z": 0, "r": 18, "rim": 16, "rimW": 9, "depth": 46 }` |
| `snowLine` | Zahl | Höhe, ab der Schnee heller wird |
| `rockSlope` | Zahl | Neigung, ab der Felsen durchscheint (0–1, kleiner = mehr Fels) |
| `rockBias` | Zahl | Verschiebt die Felsgrenze |
| `grassLine` | Zahl | Höhe, unter der Wiesen wachsen (sehr kleiner Wert = keine Wiesen) |
| `water` | Wahrheitswert | Meer/See rund um das Gelände |
| `waterY` | Zahl | Wasserspiegel (Standard 0) |
| `edge` | Objekt | Geländekante: `{ "inner": 0.92, "outer": 1.32, "height": -2 }` (Anteil des Kartenrands, Zielhöhe) |
| `spawn` | Objekt | Startpunkt im Fussmodus: `{ "x": 15, "z": 35 }` |
| `backdrop` | Objekt | Ferne Berge: `{ "count": 12, "minR": 430, "maxR": 650, "minH": 100, "maxH": 220 }` |
| `palette` | Objekt | Farben, siehe unten |
| `sky` | Objekt | Himmel, Licht und Wetter, siehe unten |

**`palette`** (Hex-Farben): `snowLight`, `snowMid`, `snowShadow`, `rock`, `rockDark`, `tree`, `treeLight`, `treeSnow`, `trunk`, `water`, `waterDeep`, `grass`, `lamp`, `wood`, `roof`, `accent`.

**`sky`**: `top`, `horizon`, `bottom`, `sunColor`, `sunDir` (`[x, y, z]`), `sunIntensity`, `hemiSky`, `hemiGround`, `hemiIntensity`, `fog`, `fogNear`, `fogFar`, `stars` (0–1), `aurora` (0–1), `particles` (`"snow"`, `"ash"` oder `"none"`), `particleAmount` (0–1), `lanternLights` (Wahrheitswert), `lanternIntensity`.

Beispiel (stark gekürzt – fehlende Farben werden ergänzt):

```json
"areas": [
  {
    "id": "wuestenpass",
    "name": "Wüstenpass",
    "subtitle": "Warmer Sand zwischen schroffen Gipfeln.",
    "difficulty": "Mittel",
    "icon": "🏜️",
    "seed": 4242,
    "base": 8, "amp": 14, "freq": 0.011,
    "peaks": [{ "x": -60, "z": -40, "h": 55, "r": 48 }],
    "snowLine": 20, "rockSlope": 0.38, "rockBias": 0.05, "grassLine": 30,
    "spawn": { "x": 10, "z": 30 },
    "palette": { "snowLight": "#ffe9b8", "snowMid": "#f4c98a", "snowShadow": "#c98f5a", "rock": "#8a5a3c", "rockDark": "#5a3724", "grass": "#d2b25a" },
    "sky": { "top": "#2f7fc4", "horizon": "#ffd49a", "sunColor": "#fff0c0", "fog": "#ffd9a8", "stars": 0, "aurora": 0, "particles": "none" }
  }
]
```

Das Starter-Gelände (Skipiste „Gipfelabfahrt“, Kartbahn „Talrunde“, Lift, Hütte) wird für jedes neue Gebiet automatisch passend erzeugt.

### `pisteProps` – neue Pistenbeläge

Liste von Belägen für Skipisten und Kartbahnen. Der Schlüssel `pisteStyles` wird als Alias akzeptiert.

| Feld | Typ | Bedeutung |
|---|---|---|
| `id` | Text, Pflicht | Eindeutige Belag-ID (1–48 Zeichen) |
| `name` | Text, Pflicht | Anzeigename (max. 40 Zeichen) |
| `kind` | Text | `"ski"`, `"kart"` oder `"any"` (Standard `any`) |
| `color` | Hex-Farbe | Fahrbahnfarbe |
| `accent` | Hex-Farbe | Farbe für Randstangen, Tore, Markierungen |
| `accent2` | Hex-Farbe | Zweite Akzentfarbe (Mittellinie, Pfeile) |
| `grip` | Zahl | Griffigkeit, 0,5–2,0 (Standard 1,0) |
| `speed` | Zahl | Tempo-Faktor, 0,5–2,0 (Standard 1,0) |

Die Werte `grip` und `speed` wirken beim Fahren auf der Strecke (Kanten-Stress, Beschleunigung).

### `ride` – Fahrwerte

Damit lassen sich Ski und Kart modulweit verändern. Der Schlüssel `vehicle` wird als Alias akzeptiert. Werte werden auf 0,3–2,5 begrenzt; 1,0 ist der Standardwert.

- `ski`: `maxSpeed`, `accel`, `brake`, `turn`, `jump`, `crashSpeed` (höher = sturzsicherer), `grip`
- `kart`: `maxSpeed`, `accel`, `brake`, `turn`, `grip`, `jump`

```json
"ride": { "ski": { "turn": 1.12, "jump": 1.18 }, "kart": { "grip": 1.08 } }
```

Mehrere aktive Mods werden nacheinander angewendet; der zuletzt geladene Wert gewinnt.

---

## JavaScript-API

Die Einstiegsdatei exportiert eine Funktion `export default function(api) { … }` (alternativ `export function register(api)` oder `export function run(api)`). Sie darf `async` sein und bekommt das `api`-Objekt:

| Eigenschaft / Methode | Bedeutung |
|---|---|
| `api.THREE` | Das Three.js-Modul (für eigene Gruppen, Meshes, Partikel …) |
| `api.mod` | `{ id, folder, name, version }` |
| `api.scene` | Die Three.js-Szene. Eigene Gruppen hier anhängen und in `onDispose` wieder entfernen. |
| `api.world` | Die Welt: u. a. `world.scene`, `world.camera`, `world.terrain` (`heightAt(x, z)`, `normalAt(x, z)`), `world.sky` (`setAuroraBoost(v)`, `uniforms`), `world.area`, `world.data` |
| `api.game` | Das Spiel: u. a. `game.state` (`"menu"`/`"playing"`), `game.playMode` (`"walk"`/`"build"`/`"ride"`), `game.player`, `game.ride`, `game.worldData`, `game.viewMode`, `game.toast(text, kind)` |
| `api.on(event, fn)` | Ereignis abonnieren (siehe Tabelle). Gibt `api` zurück. |
| `api.onFrame(fn)` | Wird jeden Frame mit `(dt, time)` aufgerufen (`dt` in Sekunden). Gibt `api` zurück. |
| `api.onDispose(fn)` | Aufräumfunktion beim Deaktivieren/Neuladen des Mods (Geometrien/Materialien entsorgen, Gruppen entfernen). |
| `api.addButton({ id, label, icon, onClick })` | Fügt einen Button in die Mod-Leiste im HUD ein. `onClick(api)` wird beim Klick aufgerufen. |
| `api.addToggle({ id, label, value, onChange })` | Fügt einen Schalter in die Mod-Leiste ein. `value` ist der Startwert (boolesch), `onChange(value, api)` wird beim Umschalten und einmal beim Laden aufgerufen. Die Stellung wird gespeichert. |
| `api.notify(text, kind)` | Zeigt eine Meldung (Toast). `kind`: `"info"`, `"success"` oder `"error"`. |
| `api.setVehicle(kind, values)` | Ändert Fahrwerte zur Laufzeit, z. B. `api.setVehicle('kart', { grip: 1.2 })`. |
| `api.getState()` | Kopie der Weltdaten `{ areaId, routes, objects }`. |

### Ereignisse

Namen können mit oder ohne `on`-Präfix geschrieben werden: `api.on('start', …)` und `api.on('onStart', …)` sind gleichbedeutend; `onRide` → `ride`, `onPlace` → `place` usw.

| Ereignis | Auslöser | Nutzdaten (`payload`) |
|---|---|---|
| `start` | Spielstart / Laden der Mods | `{ phase: "menu" }` oder `{ phase: "play", areaId }` |
| `load` | Spielstand oder Autosave geladen | `{ name }` |
| `save` | Spielstand gespeichert | `{ name }` |
| `place` | Strecke oder Objekt gesetzt | `{ kind: "route", route }` oder `{ kind: "object", object, def: { type, name, shape } }` |
| `delete` | Strecke/Objekt gelöscht | `{ kind, id, name? }` bzw. `{ kind: "object", id, type }` |
| `rotate` | Objekt gedreht | `{ object, delta }` (Bogenmaß) |
| `move` | Objekt verschoben | `{ object }` |
| `clear` | „Alles löschen“ bestätigt | `{}` |
| `mode` | Moduswechsel | `{ mode: "build" }` oder `{ mode: "walk" }` |
| `rideStart` | Fahrt beginnt | `{ routeId, route, kind }` |
| `ride` | Fahrt beginnt / endet | `{ phase: "start"\|"finish", routeId, kind, time? }` |
| `rideFinish` | Ziel erreicht | `{ routeId, name, kind, time, best, newBest }` |
| `rideEnd` | Fahrt abgebrochen | `{ reason, routeId, kind, time, name }` |
| `crash` | Sturz / Unfall | `{ routeId, kind, reason }` |

### Fehlerverhalten

- Fehler in `mod.json` (ungültiges JSON, fehlende `id`/`name`, falsche Feldtypen) werden in der Mod-Übersicht rot angezeigt; der Mod bleibt aus, das Spiel läuft weiter.
- Wirft die JS-Datei beim Laden einen Fehler, erscheint z. B. `JS-Fehler in main.js: …`.
- Wirft ein Ereignis-Handler, ein Button, ein Schalter oder `onFrame` einen Fehler, zeigt das Spiel eine Meldung und trägt den Fehler am Mod in der Übersicht nach. Ein fehlerhafter `onFrame`-Callback wird danach nicht weiter aufgerufen; das Spiel stürzt nicht ab.
- `api.notify(text, 'error')` zeigt eine rote Meldung.

### Aufräumen (wichtig)

Beim Deaktivieren oder „Neu laden“ werden alle laufenden Mod-Instanzen beendet. Entferne in `onDispose` deine Gruppen aus `api.scene` und entsorge Geometrien/Materialien, damit nichts doppelt erscheint oder Speicher belegt bleibt. Siehe `mods/funpark-xl/main.js` und `mods/polarkreis/main.js` als vollständige Beispiele (dort werden auch Schalter, Buttons, `onFrame`, Partikel und ein Sternschnuppen-Effekt gezeigt).

## Beispiel-Mods

| Ordner | Was er zeigt |
|---|---|
| `funpark-xl` | Drei neue Objekte (`torus`, `candy`, `snowman`), neuer Ski-Belag, Ski-Fahrwerte, Schalter „Glitzerstaub“ (Partikel ein/aus), Button „Konfetti“ (feiert neue Bestzeiten), `place`- und `rideFinish`-Ereignisse, `onDispose` |
| `polarkreis` | Neues Gebiet mit eigenem Höhenprofil, Palette und Polarlicht-Himmel, zwei neue Objekte (`igloo`, `crystal`), neuer Belag, Fahrwerte für Ski und Kart, Schalter „Polarlicht ×2“ (greift in den Himmel-Shader ein), Button „Sternschnuppe“ (3D-Effekt in der Szene) |

## Sicherheit

Mod-JS läuft mit den Rechten der Spielseite im Browser (kein Sandboxing). Lade nur Mods, deren Quelle du kennst. Die Spieldaten selbst werden bei Import und Laden geprüft und bereinigt; das schützt aber nicht vor bösartigem Mod-Code.
