// Agent Yoda — IC-20261123T1312Z-YODA; preserve unrelated work and offline paths.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict'),cp=require('child_process');
const root=path.resolve(__dirname,'../..');
function manifest(source){const c={self:{}};vm.runInNewContext(source,c);return JSON.parse(JSON.stringify(c.self.VIBECADE_OFFLINE));}
const before=manifest(fs.readFileSync(path.join(__dirname,'offline-before.txt'),'utf8')),after=manifest(fs.readFileSync(path.join(root,'offline-assets.js'),'utf8'));
assert.deepEqual(after.assets,before.assets);assert.equal(after.games,before.games);
const files=JSON.parse(fs.readFileSync(path.join(__dirname,'unrelated-before.json'),'utf8').replace(/^\uFEFF/,''));
for(const f of files){const name=path.join(root,f.path),hash=fs.existsSync(name)?crypto.createHash('sha256').update(fs.readFileSync(name)).digest('hex').toUpperCase():'DELETED';assert.equal(hash,f.hash,f.path);}
assert.equal(fs.readFileSync(path.join(root,'ink-claim/index.html'),'utf8').replace(/\r\n/g,'\n'),cp.execFileSync('git',['show','a7d61ec:ink-claim/index.html'],{cwd:root,encoding:'utf8'}).replace(/\r\n/g,'\n'),'All DOM/instructions unchanged');
assert.equal(cp.execFileSync('git',['diff','--numstat','--','sidebar.html'],{cwd:root,encoding:'utf8'}).trim(),'');
const report={agent:'Agent Yoda',run:'IC-20261123T1312Z-YODA',before:before.version,after:after.version,games:after.games,paths:after.assets.length,added:[],removed:[],unrelatedFilesPreserved:files.length,htmlAndInstructionsUnchanged:true,sidebarUnchanged:true};
fs.writeFileSync(path.join(__dirname,'offline-results.json'),JSON.stringify(report,null,2)+'\n');console.log(report);
