import express from 'express';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router=express.Router();

// PUBLIC
router.get('/public', asyncHandler(async(req,res)=>{
  const { q:search='', type='', sort='new' }=req.query;
  let where='WHERE d.status="Active"';
  const params=[];
  if(search){ where+=' AND (p.title LIKE ? OR p.location LIKE ?)'; params.push(`%${search}%`,`%${search}%`); }
  if(type){ where+=' AND d.deal_type=?'; params.push(type); }
  const order = sort==='price_asc' ? 'ORDER BY d.deal_price ASC' : sort==='price_desc' ? 'ORDER BY d.deal_price DESC' : 'ORDER BY d.id DESC';
  const rows=await q(`SELECT d.*, p.title, p.location, p.type property_type, p.image_path, o.full_name owner_name
                      FROM deals d JOIN properties p ON p.id=d.property_id JOIN owners o ON o.id=p.owner_id ${where} ${order}`, params);
  res.json(rows);
}));

router.use(requireAuth);

// admin/owner list
router.get('/', requireRole('admin','owner'), asyncHandler(async(req,res)=>{
  if(req.user.role==='admin'){
    return res.json(await q(`SELECT d.*, p.title, p.location FROM deals d JOIN properties p ON p.id=d.property_id ORDER BY d.id DESC`));
  }
  return res.json(await q(`SELECT d.*, p.title, p.location FROM deals d JOIN properties p ON p.id=d.property_id WHERE p.owner_id=? ORDER BY d.id DESC`,[req.user.owner_id]));
}));

router.post('/', requireRole('admin','owner'), asyncHandler(async(req,res)=>{
  const d=z.object({property_id:z.number().int(), original_price:z.number(), deal_price:z.number(), deal_type:z.enum(['Rent','Sell']), start_date:z.string(), end_date:z.string().optional()}).parse(req.body);
  const p=(await q('SELECT * FROM properties WHERE id=?',[d.property_id]))[0];
  if(!p) return res.status(404).json({message:'Property not found'});
  if(req.user.role==='owner' && p.owner_id!==req.user.owner_id) return res.status(403).json({message:'Forbidden'});
  if(p.status!=='Available') return res.status(400).json({message:'Property not available'});
  const r=await q('INSERT INTO deals (property_id,original_price,deal_price,deal_type,status,start_date,end_date) VALUES (?,?,?,?, "Active", ?, ?)',
    [d.property_id,d.original_price,d.deal_price,d.deal_type,d.start_date,d.end_date||null]);
  res.json({id:r.insertId});
}));

router.put('/:id', requireRole('admin','owner'), asyncHandler(async(req,res)=>{
  const d=z.object({deal_price:z.number().optional(), status:z.enum(['Active','Pending','Completed','Expired']).optional(), end_date:z.string().optional()}).parse(req.body);
  const deal=(await q('SELECT d.*, p.owner_id FROM deals d JOIN properties p ON p.id=d.property_id WHERE d.id=?',[req.params.id]))[0];
  if(!deal) return res.status(404).json({message:'Not found'});
  if(req.user.role==='owner' && deal.owner_id!==req.user.owner_id) return res.status(403).json({message:'Forbidden'});
  const fields=[], params=[];
  for(const k of ['deal_price','status','end_date']) if(d[k]!==undefined){fields.push(`${k}=?`);params.push(d[k]);}
  if(fields.length){params.push(req.params.id); await q(`UPDATE deals SET ${fields.join(',')} WHERE id=?`,params);}
  res.json({ok:true});
}));

router.post('/:id/complete', requireRole('admin','owner'), asyncHandler(async(req,res)=>{
  const deal=(await q('SELECT d.*, p.owner_id, p.id property_id FROM deals d JOIN properties p ON p.id=d.property_id WHERE d.id=?',[req.params.id]))[0];
  if(!deal) return res.status(404).json({message:'Not found'});
  if(req.user.role==='owner' && deal.owner_id!==req.user.owner_id) return res.status(403).json({message:'Forbidden'});
  await q('UPDATE deals SET status="Completed" WHERE id=?',[deal.id]);
  const newStatus = deal.deal_type==='Sell' ? 'Sold' : 'Rented';
  await q('UPDATE properties SET status=? WHERE id=?',[newStatus, deal.property_id]);
  await q('INSERT INTO reports (owner_id,property_id,deal_id,amount,category,created_at) VALUES (?,?,?,?,?,NOW())',[deal.owner_id,deal.property_id,deal.id,deal.deal_price,'deal']);
  res.json({ok:true});
}));

router.delete('/:id', requireRole('admin','owner'), asyncHandler(async(req,res)=>{
  const deal=(await q('SELECT d.*, p.owner_id FROM deals d JOIN properties p ON p.id=d.property_id WHERE d.id=?',[req.params.id]))[0];
  if(!deal) return res.status(404).json({message:'Not found'});
  if(req.user.role==='owner' && deal.owner_id!==req.user.owner_id) return res.status(403).json({message:'Forbidden'});
  await q('DELETE FROM deals WHERE id=?',[req.params.id]);
  res.json({ok:true});
}));

// renter accept/decline
router.post('/:id/accept', requireRole('renter'), asyncHandler(async(req,res)=>{
  const deal=(await q('SELECT d.*, p.owner_id FROM deals d JOIN properties p ON p.id=d.property_id WHERE d.id=?',[req.params.id]))[0];
  if(!deal || deal.status!=='Active') return res.status(400).json({message:'Deal not available'});
  await q('UPDATE deals SET status="Completed" WHERE id=?',[deal.id]);
  const newStatus = deal.deal_type==='Sell' ? 'Sold' : 'Rented';
  await q('UPDATE properties SET status=? WHERE id=?',[newStatus, deal.property_id]);
  await q('INSERT INTO tenant_properties (tenant_id,property_id,start_date,end_date,status) VALUES (?,?,?,?, "active")',[req.user.tenant_id,deal.property_id,new Date().toISOString().slice(0,10),null]);
  await q('INSERT INTO reports (owner_id,property_id,deal_id,amount,category,created_at) VALUES (?,?,?,?,?,NOW())',[deal.owner_id,deal.property_id,deal.id,deal.deal_price,'deal']);
  res.json({ok:true});
}));

router.post('/:id/decline', requireRole('renter'), asyncHandler(async(req,res)=>{
  const deal=(await q('SELECT * FROM deals WHERE id=?',[req.params.id]))[0];
  if(!deal || deal.status!=='Active') return res.status(400).json({message:'Deal not available'});
  await q('UPDATE deals SET status="Expired" WHERE id=?',[deal.id]);
  res.json({ok:true});
}));

export default router;
