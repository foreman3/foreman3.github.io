// Agent Yoda — SS-20261124T0713Z-YODA. Preserve prior working files and inventory.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict'),cp=require('child_process'),root=path.resolve(__dirname,'../..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8'),hash=f=>fs.existsSync(path.join(root,f))?crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex'):null;
const before=JSON.parse(fs.readFileSync(path.join(__dirname,'unrelated-before.json'),'utf8')),changed=Object.entries(before).filter(([f,h])=>hash(f)!==h).map(([f])=>f);
const assets=s=>[...s.matchAll(/"(\/?[^"\r\n]+\.[a-z0-9]+)"/g)].map(m=>m[1]);
const old=assets(fs.readFileSync(path.join(__dirname,'offline-before.txt'),'utf8')),now=assets(read('offline-assets.js')),removed=old.filter(f=>!now.includes(f)),added=now.filter(f=>!old.includes(f));
assert.deepEqual(removed,[],'Preserve all existing offline paths');
const build=cp.execSync('node scripts/build-offline.cjs --check',{cwd:root,encoding:'utf8'}).trim();
const report={agent:'Agent Yoda',run:'SS-20261124T0713Z-YODA',time:new Date().toISOString(),unrelatedFiles:Object.keys(before).length,changedUnrelated:changed,removed,added,build,productionScriptIdentical:hash('soda-shift/game.js')===hash('soda-shift/tests/baseline.js')};
fs.writeFileSync(path.join(__dirname,'offline-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));assert.deepEqual(changed,[],'Unrelated files preserved');
