import express from 'express';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router=express.Router();

router.post('/', requireAuth, requireRole('renter'), asyncHandler(async(req,res)=>{
  const d=z.object({owner_id:z.number().int(), property_id:z.number().int().optional(), message:z.string().min(5)}).parse(req.body);
  const r=await q('INSERT INTO complaints (tenant_id,owner_id,property_id,status,message,created_at) VALUES (?,?,?,?,?,NOW())',[req.user.tenant_id,d.owner_id,d.property_id||null,'Open',d.message]);
  res.json({id:r.insertId});
}));

router.get('/', requireAuth, asyncHandler(async(req,res)=>{
  if(req.user.role==='admin'){
    return res.json(await q('SELECT c.*, t.full_name tenant_name, o.full_name owner_name FROM complaints c JOIN tenants t ON t.id=c.tenant_id JOIN owners o ON o.id=c.owner_id ORDER BY c.id DESC'));
  }
  if(req.user.role==='owner'){
    return res.json(await q('SELECT c.*, t.full_name tenant_name, o.full_name owner_name FROM complaints c JOIN tenants t ON t.id=c.tenant_id JOIN owners o ON o.id=c.owner_id WHERE c.owner_id=? ORDER BY c.id DESC',[req.user.owner_id]));
  }
  return res.json(await q('SELECT c.*, t.full_name tenant_name, o.full_name owner_name FROM complaints c JOIN tenants t ON t.id=c.tenant_id JOIN owners o ON o.id=c.owner_id WHERE c.tenant_id=? ORDER BY c.id DESC',[req.user.tenant_id]));
}));

router.put('/:id/status', requireAuth, requireRole('admin'), asyncHandler(async(req,res)=>{
  const { status }=z.object({status:z.enum(['Open','In Progress','Resolved','Closed'])}).parse(req.body);
  await q('UPDATE complaints SET status=? WHERE id=?',[status, req.params.id]);
  res.json({ok:true});
}));

export default router;
