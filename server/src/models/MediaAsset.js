import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    filename: { type: String, required: true, trim: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
  },
  { timestamps: true },
);

export const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);
