import express from 'express';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router=express.Router();

router.get('/me', requireAuth, requireRole('owner'), asyncHandler(async(req,res)=>{
  res.json((await q('SELECT * FROM owners WHERE id=?',[req.user.owner_id]))[0]||null);
}));

router.use(requireAuth, requireRole('admin'));

router.get('/', asyncHandler(async(req,res)=>res.json(await q('SELECT * FROM owners ORDER BY id DESC'))));

router.post('/', asyncHandler(async(req,res)=>{
  const d=z.object({full_name:z.string().min(2), email:z.string().email(), phone:z.string().optional(), address:z.string().optional(), status:z.string().optional()}).parse(req.body);
  const r=await q('INSERT INTO owners (full_name,email,phone,address,status,owner_rating_avg,owner_rating_count) VALUES (?,?,?,?,?,0,0)',[d.full_name,d.email,d.phone||'',d.address||'',d.status||'active']);
  res.json({id:r.insertId});
}));

router.put('/:id', asyncHandler(async(req,res)=>{
  const d=z.object({full_name:z.string().min(2).optional(), email:z.string().email().optional(), phone:z.string().optional(), address:z.string().optional(), status:z.string().optional()}).parse(req.body);
  const fields=[], params=[];
  for(const k of ['full_name','email','phone','address','status']) if(d[k]!==undefined){fields.push(`${k}=?`);params.push(d[k]);}
  if(fields.length){params.push(req.params.id); await q(`UPDATE owners SET ${fields.join(',')} WHERE id=?`,params);}
  res.json({ok:true});
}));

router.delete('/:id', asyncHandler(async(req,res)=>{await q('DELETE FROM owners WHERE id=?',[req.params.id]);res.json({ok:true});}));

export default router;
