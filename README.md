# cs2_prefire

Prefire trainers for Counter-Strike 2. Each one is a script that runs on top of the official map: it puts you at the start of a route, places bots in random corners, and starts over when you die or clear them all.

| Folder | Route |
|---|---|
| `dust2/` | Outside Long to A site |

## Install

Needs the free CS2 Workshop Tools (Steam: CS2 > Properties > DLC).

```powershell
powershell -ExecutionPolicy Bypass -File dust2\build.ps1
```

If CS2 is not in `D:\SteamLibrary`, add `-Cs2 "<path to Counter-Strike Global Offensive>"`.

## Play

Restart CS2, start an offline Dust 2 match with bots, then enter this in the console (the second line once per map load):

```
sv_cheats 1
ent_create point_script {"cs_script" "cfg/prefire.vjs"}
```

## Change it

The bot count, start position and corners are at the top of `dust2/prefire.vjs`. Use `getpos` in the console to read a position (subtract 64 from the height). Run `node check.mjs` inside `dust2/` to test the run logic, then build again and restart CS2.

## Credits

The Dust 2 start and corner positions come from [OpenPrefirePrac](https://github.com/lengran/OpenPrefirePrac) (MIT, see `dust2/OpenPrefirePrac-LICENSE.txt`).
