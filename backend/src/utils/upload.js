import multer from 'multer';
import path from 'path';
import fs from 'fs';
function ensureDir(p){ if(!fs.existsSync(p)) fs.mkdirSync(p,{recursive:true}); }
export function makeUploader(subdir){
  const dir=path.join(process.cwd(),'src','uploads',subdir);
  ensureDir(dir);
  const storage=multer.diskStorage({
    destination:(req,file,cb)=>cb(null,dir),
    filename:(req,file,cb)=>{const ext=path.extname(file.originalname||'');cb(null,Date.now()+'-'+Math.round(Math.random()*1e9)+ext);}
  });
  return multer({storage});
}
