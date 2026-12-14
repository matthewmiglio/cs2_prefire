// Runs prefire.vjs against a fake game. Usage: node check.mjs
import fs from "fs"; import assert from "assert";
let think, kill, fire, chat, t = 2; const cmds = [], texts = [];
const mk = (s, bot) => {
  const c = { GetPlayerSlot: () => s, IsBot: () => bot, GetPlayerPawn: () => p };
  const p = { pos: { x: 0, y: 0, z: 0 }, ang: { yaw: 0, pitch: 0 }, alive: true, guns: [],
    IsAlive() { return this.alive; }, GetPlayerController: () => c, GetOriginalPlayerController: () => c,
    GetAbsOrigin() { return this.pos; }, GetEyePosition() { return { ...this.pos, z: this.pos.z + 64 }; }, GetEyeAngles() { return this.ang; },
    Teleport(v) { this.pos = v.position; this.ang = v.angles; }, SetHealth() {}, SetArmor() {}, SetHasHelmet() {},
    DestroyWeapons() { this.guns = []; }, GiveNamedItem(n) { this.guns.push(n); } };
  return p;
};
const me = mk(0, false); let bots = [1, 2, 3, 4, 5].map((i) => mk(i, true));
const tspawn = (x, y, yaw) => ({ GetAbsOrigin: () => ({ x, y, z: 100 }), GetAbsAngles: () => ({ yaw }) });
const Instance = {
  GetAllPlayerControllers: () => [me, ...bots].map((p) => p.GetPlayerController()), GetGameTime: () => t,
  SetThink: (f) => (think = f), SetNextThink() {}, OnPlayerKill: (f) => (kill = f), OnGunFire: (f) => (fire = f), OnPlayerChat: (f) => (chat = f),
  TraceLine: ({ start }) => ({ fraction: start.x === -700 ? 1 : 0.2 }),
};
const Console = { Log() {}, ServerCommand: (c) => cmds.push(c), RegisterCheatCommand() {} };
const Entities = {
  FindByClass: () => [tspawn(-900, -800, 0), tspawn(-700, -750, 90), tspawn(0, 2000, 0)],
  Spawn: (l) => l.map((k) => { const e = { k, msg: k.message, ok: true, IsValid: () => e.ok, Remove() { e.ok = false; }, FireInput: ({ value }) => (e.msg = value) }; texts.push(e); return e; }),
};
new Function("Instance", "Console", "Entities", fs.readFileSync(new URL("prefire.vjs", import.meta.url), "utf8").replace(/^import.*$/m, ""))(Instance, Console, Entities);

const tick = (dt = 0.5) => { t += dt; think(); };
const shown = () => texts.slice(-6).map((e) => e.msg).join("|");
const shoot = (row, side) => { // aim from T spawn at a row, left (-1) or right (1) half
  const k = texts.slice(-6)[row].k, e = me.GetEyePosition();
  const x = k.origin.x + side * 20, dx = x - e.x, dy = k.origin.y - e.y;
  me.ang = { yaw: (Math.atan2(dy, dx) * 180) / Math.PI, pitch: (-Math.atan2(k.origin.z - e.z, Math.hypot(dx, dy)) * 180) / Math.PI };
  fire({ weapon: { GetOwner: () => me } }); tick();
};
const parked = (b, x = -2073) => b.pos.x === x;

tick(); assert.equal(me.pos.x, -700); assert.equal(texts.length, 6); assert(bots.every((b) => parked(b))); // menu at the open spawn
shoot(1, 1); assert.match(shown(), /CAT > A/); shoot(1, -1); assert.match(shown(), /LONG > A/);
shoot(1, -1); assert.match(shown(), /TUNNELS > B/); tick(); assert(bots.every((b) => parked(b, 1051))); // not waiting on the B site
shoot(2, -1); assert.match(shown(), /BOTS: 4/); assert.equal(cmds.at(-2), "bot_quota 4");
shoot(3, 1); assert.match(shown(), /SHOOT: NO/); assert.equal(cmds.at(-1), "bot_dont_shoot 1");
shoot(4, -1); assert.deepEqual(me.guns, ["weapon_knife", "weapon_glock"]); shoot(4, 1); assert(me.guns.includes("weapon_ak47"));
const before = shown(); shoot(0, 1); assert.equal(shown(), before); // the title does nothing
me.ang = { yaw: -90, pitch: 0 }; fire({ weapon: { GetOwner: () => me } }); tick(); assert.equal(shown(), before); // nor does shooting away
shoot(5, 1); // start, with one more bot present than asked for
assert.equal(me.pos.x, -1971); const live = bots.filter((b) => !parked(b, 1051)); assert.equal(live.length, 4);
const at = { ...live[0].pos }; live[0].pos = { x: 9, y: 9, z: 0 }; tick(0.01); assert.equal(live[0].pos.x, at.x); // a wanderer is put back
kill({ player: live[0] }); tick(0.01); assert(parked(live[0], 1051));
kill({ player: bots.find((b) => !live.includes(b)) }); me.pos = { x: 1, y: 1, z: 1 }; tick(2); assert.equal(me.pos.x, 1); // a parked bot's death is ignored
live.slice(1).forEach((b) => kill({ player: b })); tick(0.5); assert.equal(me.pos.x, 1); tick(0.6); assert.equal(me.pos.x, -1971); // cleared: new run
me.alive = false; kill({ player: me }); tick(2); me.alive = true; me.pos = { x: 1, y: 1, z: 1 }; tick(0.01); assert.equal(me.pos.x, -1971); // died: new run
texts.slice(-6).forEach((e) => (e.ok = false)); tick(); assert.equal(texts.length, 12); // text lost in a round restart is redrawn
chat({ text: "!menu" }); tick(); assert.equal(me.pos.x, -700); assert(bots.every((b) => parked(b, 1051)));
shoot(1, 1); shoot(1, 1); shoot(5, 1); assert.equal(me.pos.x, -700); assert.equal(bots.filter((b) => !parked(b)).length, 4); // cat starts at T spawn
chat({ text: "menu" }); tick(); for (let i = 0; i < 4; i++) shoot(2, 1); assert.match(shown(), /BOTS: 8/);
shoot(5, 1); assert(bots.every((b) => parked(b))); tick(3.1); assert(bots.every((b) => !parked(b))); // asked 8, only 5 joined
console.log("ok");
