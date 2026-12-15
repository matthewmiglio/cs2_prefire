// Runs prefire.vjs against a fake game. Usage: node check.mjs
import fs from "fs"; import assert from "assert";
let think, kill, chat, t = 2; let selfOk = true, blocked = true; const cmds = [], texts = [];
const mk = (s, bot) => {
  const c = { GetPlayerSlot: () => s, IsBot: () => bot, GetPlayerPawn: () => p, GetTeamNumber: () => p.team, JoinTeam: (n) => (p.team = n) };
  const p = { pos: { x: 0, y: 0, z: 0 }, ang: { yaw: 0, pitch: 0 }, alive: true, team: bot ? 2 : 3, guns: [],
    IsAlive() { return this.alive; }, GetPlayerController: () => c, GetOriginalPlayerController: () => c,
    GetAbsOrigin() { return this.pos; }, GetEyePosition() { return { ...this.pos, z: this.pos.z + 64 }; }, GetEyeAngles() { return this.ang; },
    Teleport(v) { this.pos = v.position ?? this.pos; this.ang = v.angles ?? this.ang; }, SetMoveType(m) { this.move = m; }, GetMoveType() { return this.move; }, GetGroundEntity() { return {}; }, clip: 30, GetActiveWeapon() { return { GetData: () => ({ GetMaxClipAmmo: () => 30 }), GetClipAmmo: () => this.clip, SetClipAmmo: (n) => (this.clip = n) }; }, SetEyeAngles(a) { this.ang = a; }, IsInputPressed() { return this.fire; }, Reset() { this.alive = true; }, SetHealth() {}, SetArmor() {}, SetHasHelmet() {},
    DestroyWeapons() { this.guns = []; }, GiveNamedItem(n) { this.guns.push(n); } };
  return p;
};
const me = mk(0, false); let bots = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => mk(i, true));
const Instance = {
  GetAllPlayerControllers: () => [me, ...bots].map((p) => p.GetPlayerController()), GetGameTime: () => t, GetMapName: () => "de_dust2",
  SetThink: (f) => (think = f), SetNextThink() {}, OnPlayerKill: (f) => (kill = f), OnPlayerChat: (f) => (chat = f),
  TraceLine: ({ end }) => ({ end, didHit: blocked }),
};
const Console = { Log() {}, ServerCommand: (c) => cmds.push(c), RegisterCheatCommand() {}, ClientCommand: (s, c) => { // the player's console creates the text
  assert.equal(s, 0); assert.equal(c, "exec prefire_menu");
  for (const [, name] of fs.readFileSync(new URL("prefire_menu.cfg", import.meta.url), "utf8").matchAll(/"targetname" "(\w+)"/g)) {
    const e = { name, k: {}, ok: true, IsValid: () => e.ok, Teleport: (v) => (e.k.origin = v.position), FireInput: ({ input, value }) => (input === "SetMessage" ? (e.msg = value) : (e.color = value)) };
    texts.push(e);
  }
} };
const Entities = {
  FindByName: (n) => n === "prefire_script" ? [{ IsValid: () => selfOk }] : texts.filter((e) => e.ok && e.name === n),
};
const maps = Object.fromEntries(fs.readdirSync(new URL("maps/", import.meta.url)).map((f) => [f.replace(".json", ""), JSON.parse(fs.readFileSync(new URL("maps/" + f, import.meta.url), "utf8"))]));
const isPos = (p) => Array.isArray(p) && p.length === 4 && p.every(Number.isInteger);
for (const [m, { title, menu, routes }] of Object.entries(maps)) { // every map's data is usable
  assert(title && isPos(menu) && routes.length, m);
  for (const r of routes) {
    const at = `${m} ${r.name}`;
    assert(r.name.length <= 16 && (r.start === null || isPos(r.start)) && isPos(r.park) && r.spots.every(isPos), at);
    assert(r.spots.length >= 30, at + ": fewer corners than a run uses"); assert.equal(new Set(r.spots.map(String)).size, r.spots.length, at + ": duplicate corner");
    assert(r.spots.every((s) => Math.hypot(s[0] - r.park[0], s[1] - r.park[1]) > 8), at + ": waiting bots stand in a corner");
  }
}
maps.de_dust2.menu = [-700, -750, 100, 90]; // the aiming helper below needs a panel to the north
new Function("Instance", "Console", "Entities", "CSInputs", "CSMoveType", fs.readFileSync(new URL("prefire.vjs", import.meta.url), "utf8").replace(/^import.*$/m, "").replace("/*MAPS*/", JSON.stringify(maps).slice(1, -1)))(Instance, Console, Entities, { ATTACK: 256 }, { NONE: 0, WALK: 1 });

const PARTS = 28;
const tick = (dt = 0.5) => { t += dt; think(); };
const kind = (k) => texts.filter((e) => e.ok && e.name === `prefire_${k}`);
const shown = () => kind("label").map((l, i) => `${l.msg}: ${kind("value")[i].msg}`).join("|") + "|";
const button = (row) => (row === 0 ? kind("title")[0] : kind("value")[row - 1] ?? kind("start")[0]);
const click = () => { me.fire = true; tick(0.01); me.fire = false; tick(0.01); };
const shoot = (row, side) => { // aim from T spawn at a row, left (-1) or right (1) half
  const k = button(row).k, e = me.GetEyePosition();
  const x = k.origin.x + side * 20, dx = x - e.x, dy = k.origin.y - e.y;
  me.ang = { yaw: (Math.atan2(dy, dx) * 180) / Math.PI, pitch: (-Math.atan2(k.origin.z - e.z, Math.hypot(dx, dy)) * 180) / Math.PI };
  click();
};
const parked = (b, x = -2073) => b.pos.x === x;

assert(!cmds.includes("bot_kick")); bots[0].team = bots[1].team = 3; // the match starts with CT bots
tick(); tick(); assert.equal(me.pos.x, -700); assert.equal(texts.length, PARTS); assert(bots.every((b) => parked(b) && b.team === 2)); // menu at the open spawn
shoot(1, 1); assert.match(shown(), /CAT TO A/); shoot(1, -1); assert.match(shown(), /LONG TO A/);
shoot(1, -1); assert.match(shown(), /TUNNELS TO B/); tick(); assert(bots.every((b) => parked(b, 1051))); // not waiting on the B site
assert.doesNotMatch(shown(), /BOTS:/);
shoot(2, 1); assert.match(shown(), /SHOOT: NO/); assert.equal(cmds.at(-1), "bot_dont_shoot 1");
me.clip = 5; tick(); assert.equal(me.clip, 30); shoot(4, 1); assert.match(shown(), /AMMO: NO/); me.clip = 5; tick(); assert.equal(me.clip, 5); shoot(4, 1); assert.match(shown(), /AMMO: YES/);
shoot(3, -1); assert.deepEqual(me.guns, ["weapon_knife", "weapon_glock"]); shoot(3, 1); assert(me.guns.includes("weapon_ak47"));
const before = shown(); shoot(0, 1); assert.equal(shown(), before); // the title does nothing
me.ang = { yaw: -90, pitch: 0 }; click(); assert.equal(shown(), before); // nor does shooting away
shoot(5, 1); // start, with spare bots present
assert.equal(me.pos.x, -1971); const live = bots.filter((b) => !parked(b, 1051)); assert.equal(live.length, 10);
tick(0.01); for (const b of live) assert(Math.abs(((Math.atan2(me.pos.y - b.pos.y, me.pos.x - b.pos.x) * 180) / Math.PI - b.ang.yaw + 540) % 360 - 180) < 1); // all stare at the player
const at = { ...live[0].pos }; live[0].pos = { x: 9, y: 9, z: 0 }; tick(0.01); assert.equal(live[0].pos.x, at.x); // a wanderer is put back
const spots = maps.de_dust2.routes[2].spots;
const posted = () => bots.filter((b) => !parked(b, 1051)), where = (b) => spots.findIndex((q) => q[0] === b.pos.x && q[1] === b.pos.y);
kill({ player: bots.find((b) => parked(b, 1051)) }); tick(1); assert.equal(posted().length, 10); // a parked bot's death is ignored
let kills = 0, deepest = Math.max(...posted().map(where)); me.pos = { x: 9999, y: 9999, z: 1 };
while (posted().length) { // kill the front bot each time: the replacement always appears further back
  const b = posted().sort((p, q) => where(p) - where(q))[0]; b.alive = false; kill({ player: b }); kills++; tick(0.1); b.alive = true; tick(0.1);
  if (kills < 21) { assert.equal(posted().length, 9); tick(0.5); assert.equal(posted().length, 10); const d = Math.max(...posted().map(where)); assert(d > deepest); deepest = d; } else tick(0.5);
}
assert.equal(kills, 30); assert.equal(me.pos.x, 9999); tick(0.6); assert.equal(me.pos.x, -1971); // all 30 cleared: new run
blocked = false; me.pos = { x: -1971, y: 351, z: 22 }; me.ang = { yaw: 90, pitch: 0 }; // everything ahead is in plain view
kill({ player: posted()[0] }); tick(1); assert.equal(posted().length, 9); me.ang = { yaw: -90, pitch: 0 }; tick(0.1); assert.equal(posted().length, 10); blocked = true; // nobody appears until you look away
me.alive = false; kill({ player: me }); me.pos = { x: 1, y: 1, z: 1 }; tick(2); assert(me.alive); assert.equal(me.pos.x, -1971); // died: new run
texts.forEach((e) => (e.ok = false)); tick(5); tick(); assert.equal(texts.length, 2 * PARTS); // text lost in a round restart is redrawn
chat({ text: "!menu" }); tick(); assert.equal(me.pos.x, -700); assert(bots.every((b) => parked(b, 1051)));
shoot(1, 1); shoot(1, 1); shoot(5, 1); assert.equal(me.pos.x, -700); assert.equal(bots.filter((b) => !parked(b)).length, 10); // cat starts at T spawn
chat({ text: "menu" }); tick(); bots.slice(1).forEach((b) => (b.alive = false));
shoot(5, 1); assert(bots.every((b) => b.alive)); assert.equal(bots.filter((b) => !parked(b)).length, 10); // starts at once, even if most bots were dead
chat({ text: "menu" }); tick(); const aimAt = kind("startbar")[0]; shoot(0, 1); assert.equal(aimAt.color.r, 34); // START is green until aimed at
const e = me.GetEyePosition(), o = aimAt.k.origin; me.ang = { yaw: (Math.atan2(o.y - e.y, o.x - e.x) * 180) / Math.PI, pitch: (-Math.atan2(o.z - e.z, Math.hypot(o.x - e.x, o.y - e.y)) * 180) / Math.PI };
tick(); assert.equal(aimAt.color.r, 60);
selfOk = false; let next = 0; Instance.SetNextThink = () => next++; tick(); assert.equal(next, 0); // replaced by a new copy: stops
console.log("ok");
