import express from 'express';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router=express.Router();
router.use(requireAuth, requireRole('renter'));

router.post('/rent', asyncHandler(async(req,res)=>{
  const { property_id }=z.object({property_id:z.number().int()}).parse(req.body);
  const p=(await q('SELECT * FROM properties WHERE id=?',[property_id]))[0];
  if(!p || p.status!=='Available') return res.status(400).json({message:'Property not available'});
  await q('UPDATE properties SET status="Rented" WHERE id=?',[property_id]);
  await q('INSERT INTO tenant_properties (tenant_id,property_id,start_date,end_date,status) VALUES (?,?,?,?, "active")',[req.user.tenant_id,property_id,new Date().toISOString().slice(0,10),null]);
  await q('INSERT INTO reports (owner_id,property_id,deal_id,amount,category,created_at) VALUES (?,?,?,?,?,NOW())',[p.owner_id,property_id,null,p.price,'rent']);
  res.json({ok:true});
}));

router.post('/buy', asyncHandler(async(req,res)=>{
  const { property_id }=z.object({property_id:z.number().int()}).parse(req.body);
  const p=(await q('SELECT * FROM properties WHERE id=?',[property_id]))[0];
  if(!p || p.status!=='Available') return res.status(400).json({message:'Property not available'});
  await q('UPDATE properties SET status="Sold" WHERE id=?',[property_id]);
  await q('INSERT INTO tenant_properties (tenant_id,property_id,start_date,end_date,status) VALUES (?,?,?,?, "active")',[req.user.tenant_id,property_id,new Date().toISOString().slice(0,10),null]);
  await q('INSERT INTO reports (owner_id,property_id,deal_id,amount,category,created_at) VALUES (?,?,?,?,?,NOW())',[p.owner_id,property_id,null,p.price,'sale']);
  res.json({ok:true});
}));

router.post('/leave', asyncHandler(async(req,res)=>{
  const active=(await q('SELECT * FROM tenant_properties WHERE tenant_id=? AND status="active" ORDER BY id DESC LIMIT 1',[req.user.tenant_id]))[0];
  if(!active) return res.status(400).json({message:'No active property'});
  await q('UPDATE tenant_properties SET status="ended", end_date=? WHERE id=?',[new Date().toISOString().slice(0,10),active.id]);
  await q('UPDATE properties SET status="Available" WHERE id=?',[active.property_id]);
  res.json({ok:true});
}));

export default router;
