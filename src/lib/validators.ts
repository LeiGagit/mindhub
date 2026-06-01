import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const linkSchema = z.object({
  title: z.string().min(1, "Title is required"),
  url: z.string().url("Invalid URL"),
  description: z.string().optional(),
  categoryId: z.string().uuid().optional().nullable(),
});

export const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  address: z.string().optional(),
  date: z.string().optional().nullable(),
  notify: z.boolean().default(false),
  categoryId: z.string().uuid().optional().nullable(),
});

export const noteSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  categoryId: z.string().uuid().optional().nullable(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Name is required").max(50),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LinkInput = z.infer<typeof linkSchema>;
export type EventInput = z.infer<typeof eventSchema>;
export type NoteInput = z.infer<typeof noteSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
