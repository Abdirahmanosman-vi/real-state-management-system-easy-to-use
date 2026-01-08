import express from 'express';
import PDFDocument from 'pdfkit';
import { q } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router=express.Router();
router.use(requireAuth, requireRole('admin','owner'));

function scope(req){
  let where='WHERE 1=1'; const params=[];
  if(req.user.role==='owner'){ where+=' AND r.owner_id=?'; params.push(req.user.owner_id); }
  const { from='', to='', owner_id='', property_id='' }=req.query;
  if(from){ where+=' AND r.created_at>=?'; params.push(from); }
  if(to){ where+=' AND r.created_at<=?'; params.push(to+' 23:59:59'); }
  if(req.user.role==='admin' && owner_id){ where+=' AND r.owner_id=?'; params.push(Number(owner_id)); }
  if(property_id){ where+=' AND r.property_id=?'; params.push(Number(property_id)); }
  return {where,params};
}

router.get('/', asyncHandler(async(req,res)=>{
  const {where,params}=scope(req);
  res.json(await q(`SELECT r.*, o.full_name owner_name, p.title property_title
                    FROM reports r LEFT JOIN owners o ON o.id=r.owner_id LEFT JOIN properties p ON p.id=r.property_id
                    ${where} ORDER BY r.id DESC`, params));
}));

router.get('/export/csv', asyncHandler(async(req,res)=>{
  const {where,params}=scope(req);
  const rows=await q(`SELECT r.id, r.created_at, r.category, r.amount, o.full_name owner_name, p.title property_title
                      FROM reports r LEFT JOIN owners o ON o.id=r.owner_id LEFT JOIN properties p ON p.id=r.property_id
                      ${where} ORDER BY r.id DESC`, params);
  const header=['id','created_at','category','amount','owner_name','property_title'];
  const csv=[header.join(',')].concat(rows.map(r=>header.map(h=>JSON.stringify(r[h]??'')).join(','))).join('\n');
  res.setHeader('Content-Type','text/csv');
  res.setHeader('Content-Disposition','attachment; filename="reports.csv"');
  res.send(csv);
}));

router.get('/export/pdf', asyncHandler(async(req,res)=>{
  const {where,params}=scope(req);
  const rows=await q(`SELECT r.id, r.created_at, r.category, r.amount, o.full_name owner_name, p.title property_title
                      FROM reports r LEFT JOIN owners o ON o.id=r.owner_id LEFT JOIN properties p ON p.id=r.property_id
                      ${where} ORDER BY r.id DESC LIMIT 200`, params);
  res.setHeader('Content-Type','application/pdf');
  res.setHeader('Content-Disposition','attachment; filename="reports.pdf"');
  const doc=new PDFDocument({margin:40});
  doc.pipe(res);
  doc.fontSize(18).text('Reports', {align:'center'}); doc.moveDown();
  doc.fontSize(10).text('Generated: '+new Date().toISOString()); doc.moveDown();
  rows.forEach(r=>doc.fontSize(10).text(`${r.id} | ${new Date(r.created_at).toISOString().slice(0,10)} | ${r.category} | ${r.amount} | ${r.owner_name||''} | ${r.property_title||''}`));
  doc.end();
}));

export default router;
