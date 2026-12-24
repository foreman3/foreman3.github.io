// Build a double-clickable copy for a scavenger hunt, independent of the arcade server.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const data = (mime,bytes) => 'data:'+mime+';base64,'+Buffer.from(bytes).toString('base64');
const embed = (name,mime) => data(mime,fs.readFileSync(path.join(__dirname,name)));
const pictures = Object.fromEntries(['village','sleigh','fir','chalet'].map(key=>
  [key,embed(key+'.webp','image/webp')]));
const imports = {};
for (const name of ['game.js','flight.js','scene.js','models.js','winter-data.js','vendor/three.module.min.js','vendor/three.core.min.js']) {
  const moduleText = read(name)
    .replaceAll('./three.core.min.js','vendor/three.core.min.js')
    .replace(/(['"])\.\/(?:vendor\/)?([\w.-]+\.js)\1/g,(_,quote,file)=>quote+(file.startsWith('three.')?'vendor/':'')+file+quote)
    .replace("key+'.webp'","window.pictures[key]");
  imports[name]=data('text/javascript',moduleText);
}
const css=read('style.css').replace('fredoka.woff2',embed('fredoka.woff2','font/woff2'));
const mobile=read('../mobile-fullscreen.js').replace("import('./pwa.js').catch(() => {});",'');
const html=read('index.html')
  .replace(/<link rel="stylesheet".*\n<link rel="stylesheet".*/,()=>'<style>'+css+' .flyout-nav{display:none}</style>')
  .replace('src="sleigh.webp"','src="'+pictures.sleigh+'"')
  .replace(/<script src="..\/flyout.js"[\s\S]*?<\/body>/,()=>`
<script>window.pictures=${JSON.stringify(pictures)};</script>
<script type="importmap">${JSON.stringify({imports})}</script>
<script>${mobile}</script>
<script type="module">import 'game.js'</script>
<!-- ${read('OFL.txt')}\n${read('vendor/THREE-LICENSE.txt')} -->
</body>`);
fs.writeFileSync(path.join(__dirname,'Santas-Chimney-Run.htm'),html);
