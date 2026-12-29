import {DatabaseSync} from 'node:sqlite'
import {mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {dirname,join} from 'node:path'
import {yXmlFragmentToProsemirrorJSON} from '@tiptap/y-tiptap'
import * as Y from 'yjs'

const path=process.env.SF_DATABASE||join(process.env.LOCALAPPDATA||homedir(),'ScriptFlow','Salas','live.sqlite')
mkdirSync(dirname(path),{recursive:true,mode:0o700})
const db=new DatabaseSync(path)
db.exec(`
 PRAGMA journal_mode=WAL;
 PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,owner TEXT NOT NULL,guest TEXT NOT NULL,state BLOB);
 CREATE TABLE IF NOT EXISTS revisions(
   rev INTEGER PRIMARY KEY, room TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
   chapter TEXT NOT NULL, author TEXT NOT NULL, session TEXT NOT NULL, stamp INTEGER NOT NULL,
   previous TEXT NOT NULL, current TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS by_chapter ON revisions(room,chapter,rev DESC);
`)
const add=db.prepare('INSERT INTO rooms(id,owner,guest) VALUES(?,?,?)')
const save=db.prepare('UPDATE rooms SET state=? WHERE id=?')
const last=db.prepare('SELECT rev,session,stamp FROM revisions WHERE room=? AND chapter=? ORDER BY rev DESC LIMIT 1')
const append=db.prepare('INSERT INTO revisions(room,chapter,author,session,stamp,previous,current) VALUES(?,?,?,?,?,?,?)')
const merge=db.prepare('UPDATE revisions SET current=?,stamp=? WHERE rev=?')
const trim=db.prepare('DELETE FROM revisions WHERE room=? AND chapter=? AND rev NOT IN (SELECT rev FROM revisions WHERE room=? AND chapter=? ORDER BY rev DESC LIMIT 50)')
const read=db.prepare('SELECT rev,author,stamp,previous,current FROM revisions WHERE room=? AND chapter=? ORDER BY rev DESC LIMIT 50')
const ids=db.prepare('SELECT id FROM rooms WHERE state IS NOT NULL')
const access=db.prepare('SELECT owner,guest FROM rooms WHERE id=?')
export const roomStore={
 ids:()=>ids.all().map(row=>row.id),
 get:id=>access.get(id),
 create:(id,room)=>add.run(id,room.owner,room.guest),
 remove:id=>db.prepare('DELETE FROM rooms WHERE id=?').run(id),
 history:(id,node)=>read.all(id,node),
 load(id,doc){
  const {state}=db.prepare('SELECT state FROM rooms WHERE id=?').get(id)
  if(state)Y.applyUpdate(doc,state)
  const fragment=doc.getXmlFragment('default')
  const snapshot=()=>new Map(yXmlFragmentToProsemirrorJSON(fragment).content.map(n=>[n.attrs?.key,JSON.stringify(n)]))
  let previous=snapshot()
  // Commit the Yjs state and its per-chapter timeline together before acknowledging the update.
  doc.on('update',(_bytes,origin,_doc,tr)=>{
   const changed=tr.changedParentTypes.has(fragment)
   const next=changed?snapshot():previous
   const now=Date.now(),ctx=origin?.connection?.context
   db.exec('BEGIN IMMEDIATE')
   try{
    const saved=save.run(Y.encodeStateAsUpdate(doc),id)
    if(saved.changes&&changed)for(const [chapter,current] of next){
     const before=previous.get(chapter)
     if(!chapter||!before||before===current)continue
     const recent=last.get(id,chapter)
     const session=ctx?.session||'unknown'
     const restoring=tr.changed.has(doc.getMap('restores'))
     if(recent&&recent.session===session&&now-recent.stamp<12000&&!restoring){
      merge.run(current,now,recent.rev)
     }else{
      append.run(id,chapter,ctx?.author||'Participante',restoring?'restore':session,now,before,current)
      trim.run(id,chapter,id,chapter)
     }
    }
    db.exec('COMMIT')
    previous=next
   }catch(err){
    db.exec('ROLLBACK')
    throw err
   }
  })
 }
}

