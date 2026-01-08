import express from 'express';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router=express.Router();

router.post('/', requireAuth, requireRole('renter'), asyncHandler(async(req,res)=>{
  const d=z.object({owner_id:z.number().int(), rating:z.number().min(1).max(5), comment:z.string().optional()}).parse(req.body);
  const r=await q('INSERT INTO reviews (tenant_id,owner_id,rating,comment,created_at) VALUES (?,?,?,?,NOW())',[req.user.tenant_id,d.owner_id,d.rating,d.comment||'']);
  const agg=(await q('SELECT AVG(rating) avgRating, COUNT(*) cnt FROM reviews WHERE owner_id=?',[d.owner_id]))[0];
  await q('UPDATE owners SET owner_rating_avg=?, owner_rating_count=? WHERE id=?',[Number(agg.avgRating||0), Number(agg.cnt||0), d.owner_id]);
  res.json({id:r.insertId});
}));

router.get('/', requireAuth, asyncHandler(async(req,res)=>{
  if(req.user.role==='admin') return res.json(await q('SELECT r.*, t.full_name tenant_name, o.full_name owner_name FROM reviews r JOIN tenants t ON t.id=r.tenant_id JOIN owners o ON o.id=r.owner_id ORDER BY r.id DESC'));
  if(req.user.role==='owner') return res.json(await q('SELECT r.*, t.full_name tenant_name, o.full_name owner_name FROM reviews r JOIN tenants t ON t.id=r.tenant_id JOIN owners o ON o.id=r.owner_id WHERE r.owner_id=? ORDER BY r.id DESC',[req.user.owner_id]));
  return res.json(await q('SELECT r.*, t.full_name tenant_name, o.full_name owner_name FROM reviews r JOIN tenants t ON t.id=r.tenant_id JOIN owners o ON o.id=r.owner_id WHERE r.tenant_id=? ORDER BY r.id DESC',[req.user.tenant_id]));
}));

export default router;
