import express from 'express';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router=express.Router();

router.get('/me', requireAuth, requireRole('renter'), asyncHandler(async(req,res)=>{
  const me=(await q('SELECT * FROM tenants WHERE id=?',[req.user.tenant_id]))[0]||null;
  const cur=(await q(`SELECT p.* FROM properties p JOIN tenant_properties tp ON tp.property_id=p.id
                      WHERE tp.tenant_id=? AND tp.status='active' ORDER BY tp.id DESC LIMIT 1`,[req.user.tenant_id]))[0]||null;
  res.json({ ...(me||{}), current_property: cur });
}));

router.use(requireAuth, requireRole('admin'));

router.get('/', asyncHandler(async(req,res)=>res.json(await q('SELECT * FROM tenants ORDER BY id DESC'))));

router.post('/', asyncHandler(async(req,res)=>{
  const d=z.object({full_name:z.string().min(2), email:z.string().email(), phone:z.string().optional(), address:z.string().optional(), status:z.string().optional()}).parse(req.body);
  const r=await q('INSERT INTO tenants (full_name,email,phone,address,status) VALUES (?,?,?,?,?)',[d.full_name,d.email,d.phone||'',d.address||'',d.status||'active']);
  res.json({id:r.insertId});
}));

router.put('/:id', asyncHandler(async(req,res)=>{
  const d=z.object({full_name:z.string().min(2).optional(), email:z.string().email().optional(), phone:z.string().optional(), address:z.string().optional(), status:z.string().optional()}).parse(req.body);
  const fields=[], params=[];
  for(const k of ['full_name','email','phone','address','status']) if(d[k]!==undefined){fields.push(`${k}=?`);params.push(d[k]);}
  if(fields.length){params.push(req.params.id); await q(`UPDATE tenants SET ${fields.join(',')} WHERE id=?`,params);}
  res.json({ok:true});
}));

router.delete('/:id', asyncHandler(async(req,res)=>{await q('DELETE FROM tenants WHERE id=?',[req.params.id]);res.json({ok:true});}));

router.post('/:id/assign', asyncHandler(async(req,res)=>{
  const d=z.object({property_id:z.number().int(), start_date:z.string(), end_date:z.string().optional()}).parse(req.body);
  await q('UPDATE properties SET status="Rented" WHERE id=?',[d.property_id]);
  await q('INSERT INTO tenant_properties (tenant_id,property_id,start_date,end_date,status) VALUES (?,?,?,?, "active")',[req.params.id,d.property_id,d.start_date,d.end_date||null]);
  res.json({ok:true});
}));

export default router;
