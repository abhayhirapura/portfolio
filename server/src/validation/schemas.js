import { z } from 'zod';

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .url()
  .refine((value) => /^https?:\/\//i.test(value), 'Only http and https URLs are allowed.');

const assetUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^https?:\/\//i.test(value) || (
      value.startsWith('/') && !value.startsWith('//') && !/[\\\t\n\r]/.test(value)
    ),
    'Use an https URL or a root-relative path.',
  );

const nullableUrl = (url) =>
  z.union([url, z.literal(''), z.null()])
    .transform((value) => value || null)
    .optional();

const urlOrNull = nullableUrl(httpUrl);

export const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(4000),
  company: z.string().trim().max(160).optional().default(''),
  reason: z.string().trim().max(120).optional().default(''),
  website: z.string().max(200).optional().default(''),
});

export const analyticsSchema = z.object({
  type: z.enum([
    'page_view',
    'project_view',
    'project_click',
    'resume_view',
    'resume_download',
    'contact_submitted',
    'recruiter_mode',
  ]),
  label: z.string().trim().max(120).optional().default(''),
  path: z.string().trim().max(240).optional().default('/'),
});

export const assistantSchema = z.object({
  question: z.string().trim().min(2).max(500),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(8).max(200),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10).max(200),
});

export const projectUpdateSchema = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  category: z.string().trim().max(160).optional(),
  status: z.enum(['Live', 'In Development', 'Archived']).optional(),
  year: z.string().trim().max(20).optional(),
  tagline: z.string().trim().max(300).optional(),
  description: z.string().trim().max(2000).optional(),
  liveUrl: urlOrNull,
  githubUrl: urlOrNull,
  screenshot: nullableUrl(assetUrl),
  order: z.number().int().min(0).max(100).optional(),
  published: z.boolean().optional(),
});

export const projectDescriptionSchema = z.object({
  description: z.string().trim().max(2000).optional(),
});

export const contentSchema = z.object({
  personal: z
    .object({
      name: z.string().trim().min(1).max(160).optional(),
      designation: z.string().trim().max(240).optional(),
      summary: z.string().trim().max(4000).optional(),
      availability: z.string().trim().max(240).optional(),
      location: z.string().trim().max(160).optional(),
      email: z.string().trim().email().max(200).optional(),
      phone: z.string().trim().max(40).optional(),
      resumeUrl: assetUrl.optional(),
      profileImage: assetUrl.optional(),
    })
    .optional(),
  features: z
    .object({
      intro: z.boolean().optional(),
      lamp: z.boolean().optional(),
      terminal: z.boolean().optional(),
      assistant: z.boolean().optional(),
      analytics: z.boolean().optional(),
      sound: z.boolean().optional(),
    })
    .optional(),
});

export const replySchema = z.object({
  body: z.string().trim().min(1).max(4000),
});

export const messageUpdateSchema = z.object({
  read: z.boolean().optional(),
  archived: z.boolean().optional(),
});
