import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router=express.Router();
router.use(requireAuth, requireRole('admin'));

router.get('/', asyncHandler(async(req,res)=>{
  res.json(await q('SELECT id, full_name, email, role, owner_id, tenant_id, profile_image, created_at FROM users ORDER BY id DESC'));
}));

router.post('/', asyncHandler(async(req,res)=>{
  const d=z.object({full_name:z.string().min(2), email:z.string().email(), role:z.enum(['admin','owner','renter']), password:z.string().min(6)}).parse(req.body);
  const exist=await q('SELECT id FROM users WHERE email=?',[d.email]);
  if(exist.length) return res.status(409).json({message:'Email already used'});
  const hash=await bcrypt.hash(d.password,10);
  let ownerId=null, tenantId=null;
  if(d.role==='owner'){
    const r=await q('INSERT INTO owners (full_name,email,phone,address,status,owner_rating_avg,owner_rating_count) VALUES (?,?,?,?,?,0,0)',[d.full_name,d.email,'','', 'active']);
    ownerId=r.insertId;
  }
  if(d.role==='renter'){
    const r=await q('INSERT INTO tenants (full_name,email,phone,address,status) VALUES (?,?,?,?,?)',[d.full_name,d.email,'','', 'active']);
    tenantId=r.insertId;
  }
  const r=await q('INSERT INTO users (full_name,email,password_hash,role,owner_id,tenant_id) VALUES (?,?,?,?,?,?)',[d.full_name,d.email,hash,d.role,ownerId,tenantId]);
  res.json({id:r.insertId});
}));

router.put('/:id', asyncHandler(async(req,res)=>{
  const d=z.object({full_name:z.string().min(2).optional()}).parse(req.body);
  if(d.full_name) await q('UPDATE users SET full_name=? WHERE id=?',[d.full_name, req.params.id]);
  res.json({ok:true});
}));

router.delete('/:id', asyncHandler(async(req,res)=>{
  await q('DELETE FROM users WHERE id=?',[req.params.id]);
  res.json({ok:true});
}));

router.post('/:id/reset-password', asyncHandler(async(req,res)=>{
  const { new_password }=z.object({new_password:z.string().min(6)}).parse(req.body);
  const hash=await bcrypt.hash(new_password,10);
  await q('UPDATE users SET password_hash=? WHERE id=?',[hash, req.params.id]);
  res.json({ok:true});
}));

export default router;
