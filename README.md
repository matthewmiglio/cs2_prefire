# cs2_prefire

Practice prefiring common angles in Counter-Strike 2, on the official maps.

You pick a route and clear it corner by corner. Each run uses 30 random corners out of the 42 to 52 on that route. Ten bots start in the front ones, and each one you kill comes back further along the route until you reach the end. When you die or clear all 30, a new run starts with new corners. Repeat until the prefires feel natural.

![Firing at a bot by the pharmacy on Long](images/action.jpg)

![The settings menu at T spawn](images/menu.jpg)

It is a script that runs on top of the normal map, so there is no custom map to download. It is for offline matches only, because it needs `sv_cheats 1`.

## Maps

| Map | Routes |
|---|---|
| Dust 2 | Long to A, Cat to A, Tunnels to B |
| Mirage | A ramp, Palace to A, Apartments to B, Mid to B |
| Inferno | Banana to B, Mid to A long, Mid to A short, Apartments to A |
| Nuke | Hut to A, Radio to ramp, Ramp to B, Secret to B |
| Ancient | Main to A, Mid to A, Ramp to B |
| Anubis | Main to A, Main to B, Mid to A, Mid to B, Water to B |
| Overpass | Long to A, Short to A, Long to B, Short to B |
| Train | Main to A, Ivy to A, Ladder to A |
| Vertigo | Ramp to A, Short to A, Ramp to B |

Every corner was checked on a local CS2 server: a bot fits there, and on every map but Dust 2 it was confirmed to be visible from the route. The new maps still need to be played through by a person, so some corners may turn out to be unrealistic.

## Install

You need Windows, CS2, and the free CS2 Workshop Tools.

1. In Steam, right-click Counter-Strike 2, choose **Properties > DLC**, and tick **Counter-Strike 2 Workshop Tools**.
2. From this folder, run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File build.ps1
   ```

   If CS2 is not in `D:\SteamLibrary`, add `-Cs2 "<path to Counter-Strike Global Offensive>"`.
3. Restart CS2.

## Play

1. Start an offline match with bots on one of the maps above and join the CT side.
2. Open the console and enter:

   ```
   exec prefire
   ```

   Enter it again at any time to restart the trainer from the beginning.
3. CT bots are moved to the T side, and you are moved to T spawn, in front of the menu. Shoot the rows to change settings, then shoot **START**.

### Menu

Shoot a row's right arrow for the next value, or its left arrow (or label) for the previous one. The row and arrow you are aiming at light up.

| Row | Options |
|---|---|
| Route | The routes of the map you are on |
| Bots shoot | Yes, No |
| Gun | AK-47, M4A4, M4A1-S, AWP, Scout, Galil, FAMAS, MP9, Deagle, USP-S, Glock |
| Infinite ammo | Yes (you never reload), No |

To return to the menu during a run, type `menu` in chat, or bind a key to it:

```
bind m prefire_menu
```

## Development

| File | Purpose |
|---|---|
| `prefire.vjs` | The trainer: menu, run logic and guns. |
| `maps/*.json` | One file per map: its routes, start positions and corners. |
| `prefire.cfg` | Starts the trainer. |
| `prefire_menu.cfg` | Creates the menu's text and background. CS2 does not let the script do this itself. |
| `build.ps1` | Puts the routes into the script, compiles it and installs it into CS2. |
| `check.mjs` | Checks the route files and tests the menu and run logic against a simulated game. Needs Node.js. |

After a change, run `node check.mjs`, build again, and restart CS2.

Every map shares the same menu and run logic. To add a map, create `maps/<map name>.json` in the same form as `maps/de_dust2.json`.

To add a corner, stand in it, enter `getpos` in the console, and add `[x, y, z, yaw]` to the route's `spots` in `maps/`, which are listed in the order you meet them. Subtract 64 from the height, because `getpos` reports eye level. Yaw is the second of the three angles.

## Credits

Most start positions and many of the corners come from [OpenPrefirePrac](https://github.com/lengran/OpenPrefirePrac) by lengran, under the MIT license. See `OpenPrefirePrac-LICENSE.txt`.
