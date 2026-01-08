import express from 'express';
import { q } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router=express.Router();
router.get('/', requireAuth, asyncHandler(async(req,res)=>{
  if(req.user.role==='admin') return res.json(await q('SELECT * FROM activities ORDER BY id DESC LIMIT 100'));
  return res.json(await q('SELECT * FROM activities WHERE actor_user_id=? ORDER BY id DESC LIMIT 100',[req.user.id]));
}));
export default router;
