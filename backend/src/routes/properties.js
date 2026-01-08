import express from 'express';
import { z } from 'zod';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { makeUploader } from '../utils/upload.js';

const router=express.Router();
const uploader=makeUploader('properties');

// PUBLIC list
router.get('/public', asyncHandler(async(req,res)=>{
  const { q:search='', location='', type='', minPrice='', maxPrice='', status='', dealOnly='' } = req.query;
  let where='WHERE 1=1';
  const params=[];
  if(search){ where+=' AND (p.title LIKE ? OR p.description LIKE ?)'; params.push(`%${search}%`,`%${search}%`); }
  if(location){ where+=' AND p.location LIKE ?'; params.push(`%${location}%`); }
  if(type){ where+=' AND p.type=?'; params.push(type); }
  if(status){ where+=' AND p.status=?'; params.push(status); }
  if(minPrice){ where+=' AND p.price>=?'; params.push(Number(minPrice)); }
  if(maxPrice){ where+=' AND p.price<=?'; params.push(Number(maxPrice)); }
  const baseSql=`SELECT p.*, o.full_name owner_name FROM properties p JOIN owners o ON o.id=p.owner_id ${where}`;
  const sql = dealOnly==='true'
    ? baseSql + ` AND EXISTS (SELECT 1 FROM deals d WHERE d.property_id=p.id AND d.status='Active') ORDER BY p.id DESC`
    : baseSql + ` ORDER BY p.id DESC`;
  res.json(await q(sql, params));
}));

router.get('/public/:id', asyncHandler(async(req,res)=>{
  const rows=await q('SELECT p.*, o.full_name owner_name FROM properties p JOIN owners o ON o.id=p.owner_id WHERE p.id=?',[req.params.id]);
  if(!rows.length) return res.status(404).json({message:'Not found'});
  const deal=(await q('SELECT * FROM deals WHERE property_id=? AND status="Active" ORDER BY id DESC LIMIT 1',[req.params.id]))[0]||null;
  res.json({ ...rows[0], active_deal: deal });
}));

// PROTECTED
router.use(requireAuth);

router.get('/', asyncHandler(async(req,res)=>{
  if(req.user.role==='admin'){
    return res.json(await q('SELECT p.*, o.full_name owner_name FROM properties p JOIN owners o ON o.id=p.owner_id ORDER BY p.id DESC'));
  }
  if(req.user.role==='owner'){
    return res.json(await q('SELECT p.*, o.full_name owner_name FROM properties p JOIN owners o ON o.id=p.owner_id WHERE p.owner_id=? ORDER BY p.id DESC',[req.user.owner_id]));
  }
  return res.status(403).json({message:'Forbidden'});
}));

router.post('/', requireRole('admin','owner'), asyncHandler(async(req,res)=>{
  const d=z.object({
    title:z.string().min(2),
    type:z.enum(['House','Apartment']),
    location:z.string().min(2),
    price:z.number(),
    status:z.enum(['Available','Pending','Rented','Sold','Maintenance']).default('Available'),
    owner_id:z.number().int().optional(),
    description:z.string().optional()
  }).parse(req.body);
  const ownerId = req.user.role==='owner' ? req.user.owner_id : d.owner_id;
  if(!ownerId) return res.status(400).json({message:'owner_id required'});
  const r=await q('INSERT INTO properties (title,type,location,price,status,owner_id,description,image_path) VALUES (?,?,?,?,?,?,?,?)',
    [d.title,d.type,d.location,d.price,d.status,ownerId,d.description||'',null]);
  res.json({id:r.insertId});
}));

router.put('/:id', requireRole('admin','owner'), asyncHandler(async(req,res)=>{
  const d=z.object({
    title:z.string().min(2).optional(),
    type:z.enum(['House','Apartment']).optional(),
    location:z.string().min(2).optional(),
    price:z.number().optional(),
    status:z.enum(['Available','Pending','Rented','Sold','Maintenance']).optional(),
    description:z.string().optional()
  }).parse(req.body);
  const p=(await q('SELECT * FROM properties WHERE id=?',[req.params.id]))[0];
  if(!p) return res.status(404).json({message:'Not found'});
  if(req.user.role==='owner' && p.owner_id!==req.user.owner_id) return res.status(403).json({message:'Forbidden'});
  const fields=[], params=[];
  for(const k of ['title','type','location','price','status','description']) if(d[k]!==undefined){fields.push(`${k}=?`);params.push(d[k]);}
  if(fields.length){params.push(req.params.id); await q(`UPDATE properties SET ${fields.join(',')} WHERE id=?`,params);}
  res.json({ok:true});
}));

router.delete('/:id', requireRole('admin','owner'), asyncHandler(async(req,res)=>{
  const p=(await q('SELECT * FROM properties WHERE id=?',[req.params.id]))[0];
  if(!p) return res.status(404).json({message:'Not found'});
  if(req.user.role==='owner' && p.owner_id!==req.user.owner_id) return res.status(403).json({message:'Forbidden'});
  await q('DELETE FROM properties WHERE id=?',[req.params.id]);
  res.json({ok:true});
}));

router.post('/:id/image', requireRole('admin','owner'), uploader.single('image'), asyncHandler(async(req,res)=>{
  const p=(await q('SELECT * FROM properties WHERE id=?',[req.params.id]))[0];
  if(!p) return res.status(404).json({message:'Not found'});
  if(req.user.role==='owner' && p.owner_id!==req.user.owner_id) return res.status(403).json({message:'Forbidden'});
  const rel=`/uploads/properties/${req.file.filename}`;
  await q('UPDATE properties SET image_path=? WHERE id=?',[rel, req.params.id]);
  res.json({path:rel});
}));

export default router;
