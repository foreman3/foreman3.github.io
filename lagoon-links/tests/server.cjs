const path=require('node:path')
const http=require('node:http')
const fs=require('node:fs')
const root=path.resolve(__dirname,'../..')
module.exports=async function serve() {
  const server=http.createServer((req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname
    const file=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''))
    if(!file.startsWith(root+path.sep)) return res.writeHead(403).end()
    fs.readFile(file,(err,data)=>{
      const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'}
      res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream')
      res.writeHead(err?404:200).end(data)
    })
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  server.unref()
  return 'http://127.0.0.1:'+server.address().port
}
