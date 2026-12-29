import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {rolldown} from 'rolldown'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
if(process.platform!=='win32'||process.arch!=='x64'||process.versions.node.split('.')[0]!=='24')
 throw Error('Compila el servidor con Node 24 para Windows x64.')
const cloud=readFileSync('cloudflared.exe')
if(createHash('sha256').update(cloud).digest('hex')!=='6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264')
 throw Error('Se requiere el binario de cloudflared indicado en docs/COMPILAR.md.')
mkdirSync('dist/host',{recursive:true})
function pack(name,data){
 writeFileSync('dist/host/'+name+'.gz',gzipSync(data,{level:5}))
}
const build=await rolldown({input:'live-server.mjs',platform:'node'})
const {output}=await build.generate({format:'esm',codeSplitting:false})
if(output.length!==1||output[0].imports.some(m=>!m.startsWith('node:')))throw Error('Dependencias externas sin empaquetar')
pack('host.mjs',output[0].code)
await build.close()
pack('node.exe',readFileSync(process.execPath))
pack('cloudflared.exe',cloud)
pack('Licencias.txt',['NODE-LICENSE','CLOUDFLARED-LICENSE','TERCEROS-EN-VIVO','TERCEROS'].map(name=>name+'\n\n'+readFileSync('docs/'+name+'.txt','utf8')).join('\n\n'))

