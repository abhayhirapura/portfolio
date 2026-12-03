import { Router } from 'express';
import {
  changePassword,
  createProject,
  deleteProject,
  deleteMessage,
  getAnalytics,
  getContent,
  listMessages,
  listProjects,
  login,
  logout,
  me,
  replyToMessage,
  retryNotification,
  updateContent,
  updateMessage,
  updateProject,
  uploadProjectImage,
  uploadResume,
} from '../controllers/adminController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireDb } from '../middleware/requireDb.js';
import { loginLimiter } from '../middleware/rateLimits.js';
import { sameOrigin } from '../middleware/sameOrigin.js';
import { validate } from '../middleware/validate.js';
import { upload } from '../services/storage.js';
import {
  contentSchema,
  loginSchema,
  messageUpdateSchema,
  passwordSchema,
  projectUpdateSchema,
  projectCreateSchema,
  replySchema,
} from '../validation/schemas.js';

const router = Router();

router.post('/login', requireDb, sameOrigin, loginLimiter, validate(loginSchema), login);
router.post('/logout', sameOrigin, logout);

router.use(requireDb, requireAuth);

router.get('/me', me);
router.post('/password', sameOrigin, validate(passwordSchema), changePassword);

router.get('/messages', listMessages);
router.patch('/messages/:id', sameOrigin, validate(messageUpdateSchema), updateMessage);
router.delete('/messages/:id', sameOrigin, deleteMessage);
router.post('/messages/:id/reply', sameOrigin, validate(replySchema), replyToMessage);
router.post('/messages/:id/retry-notification', sameOrigin, retryNotification);

router.get('/projects', listProjects);
router.post('/projects', sameOrigin, validate(projectCreateSchema), createProject);
router.patch('/projects/:id', sameOrigin, validate(projectUpdateSchema), updateProject);
router.delete('/projects/:id', sameOrigin, deleteProject);
router.post('/projects/:id/image', sameOrigin, upload.single('file'), uploadProjectImage);

router.get('/content', getContent);
router.patch('/content', sameOrigin, validate(contentSchema), updateContent);
router.post('/resume', sameOrigin, upload.single('file'), uploadResume);

router.get('/analytics', getAnalytics);

export default router;
