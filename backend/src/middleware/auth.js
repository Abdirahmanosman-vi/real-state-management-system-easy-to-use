import jwt from 'jsonwebtoken';
import { q } from '../db.js';
export async function requireAuth(req,res,next){
  const hdr=req.headers.authorization||''; const token=hdr.startsWith('Bearer ')?hdr.slice(7):null;
  if(!token) return res.status(401).json({message:'Unauthorized'});
  try{
    const payload=jwt.verify(token, process.env.JWT_SECRET);
    const users=await q('SELECT id, full_name, email, role, owner_id, tenant_id, profile_image FROM users WHERE id=?',[payload.sub]);
    if(!users.length) return res.status(401).json({message:'Unauthorized'});
    req.user=users[0]; next();
  }catch(e){ return res.status(401).json({message:'Unauthorized'}); }
}
export function requireRole(...roles){
  return (req,res,next)=>{ if(!req.user) return res.status(401).json({message:'Unauthorized'});
    if(!roles.includes(req.user.role)) return res.status(403).json({message:'Forbidden'}); next(); };
}
