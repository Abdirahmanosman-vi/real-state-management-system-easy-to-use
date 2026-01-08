import express from 'express';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router=express.Router();

router.get('/admin', requireAuth, requireRole('admin'), asyncHandler(async(req,res)=>{
  const totals=(await q(`SELECT
    (SELECT COUNT(*) FROM properties) total_properties,
    (SELECT COUNT(*) FROM owners) total_owners,
    (SELECT COUNT(*) FROM tenants) total_tenants,
    (SELECT IFNULL(SUM(amount),0) FROM reports) total_revenue`))[0];
  const status=await q('SELECT status, COUNT(*) count FROM properties GROUP BY status');
  const income=await q('SELECT DATE(created_at) day, SUM(amount) total FROM reports GROUP BY DATE(created_at) ORDER BY day ASC');
  const deals=await q('SELECT d.*, p.title FROM deals d JOIN properties p ON p.id=d.property_id ORDER BY d.id DESC LIMIT 8');
  res.json({totals,status,income,deals});
}));

router.get('/owner', requireAuth, requireRole('owner'), asyncHandler(async(req,res)=>{
  const ownerId=req.user.owner_id;
  const totals=(await q(`SELECT
    (SELECT COUNT(*) FROM properties WHERE owner_id=?) total_properties,
    (SELECT IFNULL(SUM(amount),0) FROM reports WHERE owner_id=?) revenue`,[ownerId,ownerId]))[0];
  const status=await q('SELECT status, COUNT(*) count FROM properties WHERE owner_id=? GROUP BY status',[ownerId]);
  const income=await q('SELECT DATE(created_at) day, SUM(amount) total FROM reports WHERE owner_id=? GROUP BY DATE(created_at) ORDER BY day ASC',[ownerId]);
  const deals=await q('SELECT d.*, p.title FROM deals d JOIN properties p ON p.id=d.property_id WHERE p.owner_id=? ORDER BY d.id DESC LIMIT 8',[ownerId]);
  res.json({totals,status,income,deals});
}));

router.get('/renter', requireAuth, requireRole('renter'), asyncHandler(async(req,res)=>{
  const cur=(await q(`SELECT p.* FROM properties p JOIN tenant_properties tp ON tp.property_id=p.id
                      WHERE tp.tenant_id=? AND tp.status='active' ORDER BY tp.id DESC LIMIT 1`,[req.user.tenant_id]))[0]||null;
  const deals=await q('SELECT d.*, p.title, p.location, p.image_path FROM deals d JOIN properties p ON p.id=d.property_id WHERE d.status="Active" ORDER BY d.id DESC LIMIT 6');
  const complaints=await q('SELECT * FROM complaints WHERE tenant_id=? ORDER BY id DESC LIMIT 6',[req.user.tenant_id]);
  res.json({current_property:cur,deal_suggestions:deals,complaints});
}));

export default router;
