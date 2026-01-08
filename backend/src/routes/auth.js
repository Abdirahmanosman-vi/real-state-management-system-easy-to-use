import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { makeUploader } from '../utils/upload.js';
const router=express.Router();
const uploader=makeUploader('profiles');

router.post('/login', asyncHandler(async (req,res)=>{
  const { email, password } = z.object({email:z.string().email(), password:z.string().min(1)}).parse(req.body);
  const users=await q('SELECT * FROM users WHERE email=?',[email]);
  if(!users.length) return res.status(401).json({message:'Invalid credentials'});
  const u=users[0];
  const ok=await bcrypt.compare(password, u.password_hash);
  if(!ok) return res.status(401).json({message:'Invalid credentials'});
  const token=jwt.sign({sub:u.id,role:u.role}, process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d'});
  res.json({token, user:{id:u.id, full_name:u.full_name, email:u.email, role:u.role, profile_image:u.profile_image, owner_id:u.owner_id, tenant_id:u.tenant_id}});
}));

router.post('/register', asyncHandler(async (req,res)=>{
  const d=z.object({role:z.enum(['owner','renter']), full_name:z.string().min(2), email:z.string().email(), password:z.string().min(6), phone:z.string().optional(), address:z.string().optional()}).parse(req.body);
  const existing=await q('SELECT id FROM users WHERE email=?',[d.email]);
  if(existing.length) return res.status(409).json({message:'Email already used'});
  const hash=await bcrypt.hash(d.password,10);

  if(d.role==='owner'){
    const r=await q('INSERT INTO owners (full_name,email,phone,address,status,owner_rating_avg,owner_rating_count) VALUES (?,?,?,?,?,0,0)',[d.full_name,d.email,d.phone||'',d.address||'','active']);
    const ownerId=r.insertId;
    const u=await q('INSERT INTO users (full_name,email,password_hash,role,owner_id) VALUES (?,?,?,?,?)',[d.full_name,d.email,hash,'owner',ownerId]);
    const userId=u.insertId;
    const token=jwt.sign({sub:userId,role:'owner'},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d'});
    return res.json({token,user:{id:userId, full_name:d.full_name,email:d.email,role:'owner',owner_id:ownerId}});
  }else{
    const r=await q('INSERT INTO tenants (full_name,email,phone,address,status) VALUES (?,?,?,?,?)',[d.full_name,d.email,d.phone||'',d.address||'','active']);
    const tenantId=r.insertId;
    const u=await q('INSERT INTO users (full_name,email,password_hash,role,tenant_id) VALUES (?,?,?,?,?)',[d.full_name,d.email,hash,'renter',tenantId]);
    const userId=u.insertId;
    const token=jwt.sign({sub:userId,role:'renter'},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d'});
    return res.json({token,user:{id:userId, full_name:d.full_name,email:d.email,role:'renter',tenant_id:tenantId}});
  }
}));

router.get('/me', requireAuth, asyncHandler(async (req,res)=>res.json({user:req.user})));

router.put('/profile', requireAuth, asyncHandler(async (req,res)=>{
  const d=z.object({full_name:z.string().min(2), phone:z.string().optional(), address:z.string().optional()}).parse(req.body);
  await q('UPDATE users SET full_name=? WHERE id=?',[d.full_name, req.user.id]);
  if(req.user.role==='owner' && req.user.owner_id) await q('UPDATE owners SET full_name=?, phone=?, address=? WHERE id=?',[d.full_name,d.phone||'',d.address||'',req.user.owner_id]);
  if(req.user.role==='renter' && req.user.tenant_id) await q('UPDATE tenants SET full_name=?, phone=?, address=? WHERE id=?',[d.full_name,d.phone||'',d.address||'',req.user.tenant_id]);
  const u=(await q('SELECT id, full_name, email, role, owner_id, tenant_id, profile_image FROM users WHERE id=?',[req.user.id]))[0];
  res.json({user:u});
}));

router.put('/change-password', requireAuth, asyncHandler(async (req,res)=>{
  const d=z.object({current_password:z.string().min(1), new_password:z.string().min(6)}).parse(req.body);
  const row=(await q('SELECT password_hash FROM users WHERE id=?',[req.user.id]))[0];
  const ok=await bcrypt.compare(d.current_password,row.password_hash);
  if(!ok) return res.status(400).json({message:'Current password incorrect'});
  const hash=await bcrypt.hash(d.new_password,10);
  await q('UPDATE users SET password_hash=? WHERE id=?',[hash, req.user.id]);
  res.json({ok:true});
}));

router.post('/profile-image', requireAuth, uploader.single('image'), asyncHandler(async (req,res)=>{
  const rel=`/uploads/profiles/${req.file.filename}`;
  await q('UPDATE users SET profile_image=? WHERE id=?',[rel, req.user.id]);
  res.json({path:rel});
}));

export default router;
