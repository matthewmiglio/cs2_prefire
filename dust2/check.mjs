import fs from "fs"; import assert from "assert";
let think, kill, t = 0;
const mk = (s, bot) => { const c={GetPlayerSlot:()=>s,IsBot:()=>bot}; const p={pos:{x:0,y:0,z:0},alive:true,IsAlive(){return this.alive},GetPlayerController:()=>c,GetOriginalPlayerController:()=>c,GetAbsOrigin(){return this.pos},Teleport(v){this.pos=v.position},SetHealth(){}}; return p; };
const me = mk(0,false), bots=[1,2,3,4,5].map(i=>mk(i,true)), all=[me,...bots];
const Instance={FindEntitiesByClass:()=>all,SetThink:f=>think=f,SetNextThink(){},GetGameTime:()=>t,OnPlayerKill:f=>kill=f,ServerCommand(){}};
new Function("Instance", fs.readFileSync("prefire.vjs","utf8").replace(/^import.*$/m,""))(Instance);
const key=()=>bots.map(b=>b.pos.x+","+b.pos.y), parked=b=>b.pos.x===-2073;
think(); const a=key(); assert(new Set(a).size===5 && !bots.some(parked) && me.pos.x===211);
bots[0].pos={x:9,y:9,z:0}; think(); assert.equal(key()[0],a[0]);          // wanderer returned
kill({player:bots[0]}); bots[0].pos={x:0,y:0,z:0}; think(); assert(parked(bots[0])); // killed bot parked
me.pos={x:1,y:1,z:1}; bots.slice(1).forEach(b=>kill({player:b})); think(); assert(me.pos.x===1);
t=2; think(); assert(me.pos.x===211 && !bots.some(parked)); assert.notDeepEqual(key(),a); // cleared -> new run
me.alive=false; kill({player:me}); t=4; think(); me.alive=true; me.pos={x:1,y:1,z:1}; think(); assert(me.pos.x===211); // death -> new run
console.log("ok");
