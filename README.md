# cs2_prefire

Practice prefiring common angles in Counter-Strike 2, on the official maps.

You pick a route, bots spawn in random corners along it, and you clear them. When you die or kill them all, the run restarts with new corners. Repeat until the prefires feel natural.

It is a script that runs on top of the normal map, so there is no custom map to download. It is for offline matches only, because it needs `sv_cheats 1`.

## Maps

| Map | Routes | Status |
|---|---|---|
| Dust 2 | Long to A, Cat to A, Tunnels to B | In progress: the menu and the Cat and Tunnels routes still need testing in game |

## Install

You need Windows, CS2, and the free CS2 Workshop Tools.

1. In Steam, right-click Counter-Strike 2, choose **Properties > DLC**, and tick **Counter-Strike 2 Workshop Tools**.
2. From this folder, run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File dust2\build.ps1
   ```

   If CS2 is not in `D:\SteamLibrary`, add `-Cs2 "<path to Counter-Strike Global Offensive>"`.
3. Restart CS2.

## Play

1. Start an offline Dust 2 match with bots.
2. Open the console and enter:

   ```
   sv_cheats 1
   ent_create point_script {"cs_script" "cfg/prefire.vjs"}
   ```

   Enter the second line only once each time you load the map. Running it twice starts two copies.
3. You are moved to T spawn, in front of the menu. Shoot the rows to change settings, then shoot **START**.

### Menu

Shoot the left half of a row for the previous value, or the right half for the next.

| Row | Options |
|---|---|
| Route | Long > A, Cat > A, Tunnels > B |
| Bots | 1 to 10 (if the game lets fewer join, the run starts with those) |
| Bots shoot | Yes, No |
| Gun | AK-47, M4A4, M4A1-S, AWP, Scout, Galil, FAMAS, MP9, Deagle, USP-S, Glock |

To return to the menu during a run, type `menu` in chat, or bind a key to it:

```
bind m prefire_menu
```

## Planned maps

Nothing here is started. OpenPrefirePrac already has corner positions for all of these routes, though some may be out of date with the current maps.

| Map | Possible routes |
|---|---|
| Mirage | A ramp, Palace, B apartments, Mid to B |
| Inferno | Banana to B, Mid to A long, Mid to A short, A apartments |
| Nuke | Hut to A, Radio to Ramp, Ramp to B, Secret to B |
| Ancient | A main, Mid to A, Ramp to B |
| Anubis | A main, B main, Mid to A, Mid to B, Water to B |
| Overpass | A long, A short, B long, B short |
| Train | A main, Ivy to A, Ladder to A |
| Vertigo | A ramp, A short, B ramp |

Before adding a second map:

- Move the menu and run logic out of `dust2/` so every map shares it.
- Give each map its own installed file name. Every build currently installs as `prefire`, so a second map would overwrite the first.

## Development

| File | Purpose |
|---|---|
| `dust2/prefire.vjs` | The trainer. Routes, corners and guns are at the top. |
| `dust2/build.ps1` | Compiles the script and installs it into CS2. |
| `dust2/check.mjs` | Tests the menu and run logic against a simulated game. Needs Node.js. |

After a change, run `node dust2/check.mjs`, build again, and restart CS2.

To add a corner, stand in it, enter `getpos` in the console, and add `[x, y, z, yaw]` to the route's `spots`. Subtract 64 from the height, because `getpos` reports eye level. Yaw is the second of the three angles.

## Credits

Start and corner positions come from [OpenPrefirePrac](https://github.com/lengran/OpenPrefirePrac) by lengran, under the MIT license. See `dust2/OpenPrefirePrac-LICENSE.txt`.
