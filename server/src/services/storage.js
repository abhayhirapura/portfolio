import { createHash, randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import { config } from '../config/env.js';
import { ApiError } from '../utils/helpers.js';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const PDF_TYPES = ['application/pdf'];

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const allowed = [...IMAGE_TYPES, ...PDF_TYPES];
    if (!allowed.includes(file.mimetype)) {
      return callback(new ApiError(415, 'Unsupported file type. Use PNG, JPEG, WebP or PDF.', 'UNSUPPORTED_TYPE'));
    }
    callback(null, true);
  },
});

function matchesSignature(buffer, mimetype) {
  if (mimetype === 'application/pdf') {
    return buffer.subarray(0, 5).toString() === '%PDF-';
  }
  if (mimetype === 'image/png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mimetype === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimetype === 'image/webp') {
    return buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP';
  }
  return false;
}

function extensionFor(mimetype) {
  return {
    'application/pdf': 'pdf',
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
  }[mimetype];
}

export function validateFile(file) {
  if (!file?.buffer?.length) throw new ApiError(400, 'No file received.', 'NO_FILE');
  if (!matchesSignature(file.buffer, file.mimetype)) {
    throw new ApiError(415, 'File content does not match its declared type.', 'SIGNATURE_MISMATCH');
  }
}

function cloudinaryFolder(kind) {
  const base = (config.CLOUDINARY_FOLDER || 'apsr-portfolio').replace(/^\/+|\/+$/g, '');
  const safeKind = String(kind || 'media').replace(/[^a-zA-Z0-9_-]/g, '-');
  return `${base}/${safeKind}`;
}

function cloudinarySignature(params) {
  const input = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return createHash('sha1').update(`${input}${config.CLOUDINARY_API_SECRET}`).digest('hex');
}

function safeCloudinaryDetail(message) {
  let detail = String(message || '');
  for (const [value, replacement] of [
    [config.CLOUDINARY_API_SECRET, '[redacted-secret]'],
    [config.CLOUDINARY_API_KEY, '[redacted-key]'],
    [config.CLOUDINARY_CLOUD_NAME, '[redacted-cloud]'],
  ]) {
    if (value) detail = detail.split(value).join(replacement);
  }
  return detail.replace(/\[prodenv:[a-f0-9]+\]\s*/gi, '').trim().slice(0, 240);
}

async function cloudinaryError(response) {
  try {
    const data = await response.json();
    const detail = safeCloudinaryDetail(data?.error?.message);
    return detail ? `: ${detail}` : '';
  } catch {
    return '';
  }
}

function assertCloudinaryFolder(key) {
  const base = (config.CLOUDINARY_FOLDER || 'apsr-portfolio').replace(/^\/+|\/+$/g, '');
  if (!key || !key.startsWith(`${base}/`)) {
    throw new ApiError(400, 'Refusing to manage a Cloudinary asset outside the portfolio folder.', 'STORAGE_SCOPE_BLOCKED');
  }
}

async function saveCloudinary(buffer, mimetype, kind) {
  const folder = cloudinaryFolder(kind);
  const publicId = `${Date.now()}-${randomUUID()}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    folder,
    public_id: publicId,
    timestamp,
    overwrite: 'false',
  };

  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mimetype }), `upload.${extensionFor(mimetype)}`);
  form.append('api_key', config.CLOUDINARY_API_KEY);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('public_id', publicId);
  form.append('overwrite', 'false');
  form.append('signature', cloudinarySignature(params));

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.CLOUDINARY_CLOUD_NAME)}/image/upload`,
    { method: 'POST', body: form, signal: AbortSignal.timeout(20000) },
  );

  if (!response.ok) {
    const detail = await cloudinaryError(response);
    throw new ApiError(502, `Cloud storage upload failed (HTTP ${response.status})${detail}`, 'STORAGE_UPLOAD_FAILED');
  }

  const data = await response.json();
  if (!data?.secure_url || !data?.public_id) {
    throw new ApiError(502, 'Cloud storage returned an incomplete response.', 'STORAGE_UPLOAD_FAILED');
  }

  return {
    url: data.secure_url,
    key: data.public_id,
    resourceType: data.resource_type || 'image',
    provider: 'cloudinary',
  };
}

let s3Client = null;
async function getS3Client() {
  if (!s3Client) {
    const { S3Client } = await import('@aws-sdk/client-s3');
    s3Client = new S3Client({
      region: config.S3_REGION,
      ...(config.S3_ENDPOINT ? { endpoint: config.S3_ENDPOINT, forcePathStyle: true } : {}),
      credentials: {
        accessKeyId: config.S3_ACCESS_KEY_ID,
        secretAccessKey: config.S3_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3Client;
}

async function saveLocal(buffer, key) {
  const root = path.resolve(process.cwd(), config.UPLOAD_DIR);
  const target = path.join(root, key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, buffer);
  const base = config.PUBLIC_UPLOAD_BASE || '/uploads';
  return {
    url: `${base.replace(/\/$/, '')}/${key.split(path.sep).join('/')}`,
    key,
    provider: 'local',
  };
}

async function saveMongo(buffer, key, mimetype, size) {
  const { MediaAsset } = await import('../models/MediaAsset.js');
  const asset = await MediaAsset.create({
    key,
    filename: path.basename(key),
    mimetype,
    size,
    data: buffer,
  });
  const base = (config.PUBLIC_UPLOAD_BASE || '/api/media').replace(/\/$/, '');
  return {
    url: `${base}/${asset._id}`,
    key: asset._id.toString(),
    provider: 'mongo',
  };
}

async function saveS3(buffer, key, mimetype) {
  const { PutObjectCommand } = await import('@aws-sdk/client-s3');
  const client = await getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: config.S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: mimetype,
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  );
  const base =
    config.S3_PUBLIC_BASE ||
    (config.S3_ENDPOINT
      ? `${config.S3_ENDPOINT.replace(/\/$/, '')}/${config.S3_BUCKET}`
      : `https://${config.S3_BUCKET}.s3.${config.S3_REGION}.amazonaws.com`);
  return {
    url: `${base.replace(/\/$/, '')}/${key}`,
    key,
    provider: 's3',
  };
}

export async function saveUpload(file, kind = 'media') {
  validateFile(file);
  const ext = extensionFor(file.mimetype);
  const key = path.join(kind, `${Date.now()}-${randomUUID()}.${ext}`);
  let saved;

  if (config.STORAGE_DRIVER === 's3') {
    saved = await saveS3(file.buffer, key, file.mimetype);
  } else if (config.STORAGE_DRIVER === 'cloudinary') {
    saved = await saveCloudinary(file.buffer, file.mimetype, kind);
  } else if (config.STORAGE_DRIVER === 'mongo') {
    saved = await saveMongo(file.buffer, key, file.mimetype, file.size);
  } else {
    saved = await saveLocal(file.buffer, key);
  }

  return { ...saved, mimetype: file.mimetype, size: file.size };
}

export async function deleteUpload(saved) {
  if (!saved?.key) return false;
  const provider = saved.provider || (config.STORAGE_DRIVER === 'cloudinary' ? 'cloudinary' : config.STORAGE_DRIVER);

  if (provider === 'cloudinary') {
    assertCloudinaryFolder(saved.key);
    const resourceType = saved.resourceType || 'image';
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { public_id: saved.key, timestamp, invalidate: 'true' };
    const form = new FormData();
    form.append('api_key', config.CLOUDINARY_API_KEY);
    form.append('public_id', saved.key);
    form.append('timestamp', String(timestamp));
    form.append('invalidate', 'true');
    form.append('signature', cloudinarySignature(params));

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.CLOUDINARY_CLOUD_NAME)}/${resourceType}/destroy`,
      { method: 'POST', body: form, signal: AbortSignal.timeout(20000) },
    );
    if (!response.ok) {
      const detail = await cloudinaryError(response);
      throw new ApiError(502, `Cloud storage deletion failed (HTTP ${response.status})${detail}`, 'STORAGE_DELETE_FAILED');
    }
    const data = await response.json();
    return data.result === 'ok' || data.result === 'not found';
  }

  if (provider === 'mongo') {
    if (!mongoose.isValidObjectId(saved.key)) {
      throw new ApiError(400, 'Invalid MongoDB media identifier.', 'STORAGE_SCOPE_BLOCKED');
    }
    const { MediaAsset } = await import('../models/MediaAsset.js');
    const removed = await MediaAsset.findByIdAndDelete(saved.key);
    return Boolean(removed);
  }

  if (provider === 's3') {
    const { DeleteObjectCommand } = await import('@aws-sdk/client-s3');
    const client = await getS3Client();
    await client.send(new DeleteObjectCommand({ Bucket: config.S3_BUCKET, Key: saved.key }));
    return true;
  }

  const root = path.resolve(process.cwd(), config.UPLOAD_DIR);
  const target = path.resolve(root, saved.key);
  if (!target.startsWith(`${root}${path.sep}`)) {
    throw new ApiError(400, 'Refusing to delete a file outside the upload directory.', 'STORAGE_SCOPE_BLOCKED');
  }
  await unlink(target).catch(() => {});
  return true;
}
