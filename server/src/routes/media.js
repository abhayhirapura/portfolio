import { Router } from 'express';
import mongoose from 'mongoose';
import { MediaAsset } from '../models/MediaAsset.js';
import { requireDb } from '../middleware/requireDb.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';

const router = Router();

router.get(
  '/:id',
  requireDb,
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new ApiError(404, 'Media not found.', 'NOT_FOUND');
    }

    const asset = await MediaAsset.findById(req.params.id).select('+data');
    if (!asset) throw new ApiError(404, 'Media not found.', 'NOT_FOUND');

    res.set({
      'Content-Type': asset.mimetype,
      'Content-Length': String(asset.data.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    res.send(asset.data);
  }),
);

export default router;
