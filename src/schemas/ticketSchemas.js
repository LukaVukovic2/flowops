/**
 * Ticket Validation Schemas
 * Zod schemas for ticket forms
 * Requirements: 2.1, 2.10, 12.1, 12.6
 */

import { z } from 'zod';

/**
 * Ticket creation/edit schema
 * Validates all fields for ticket form
 */
export const ticketSchema = z.object({
  title: z
    .string()
    .min(1, 'Naslov je obavezan')
    .max(200, 'Naslov može imati najviše 200 znakova'),
  description: z
    .string()
    .min(1, 'Opis je obavezan')
    .max(5000, 'Opis može imati najviše 5000 znakova'),
  priority: z
    .enum(['Niski', 'Srednji', 'Visoki', 'Hitni'], {
      errorMap: () => ({ message: 'Odaberite valjani prioritet' })
    }),
  assigneeId: z
    .string()
    .uuid('Nevažeći ID tehničara')
    .optional()
    .nullable()
    .or(z.literal('')),
  assetId: z
    .string()
    .uuid('Nevažeći ID imovine')
    .optional()
    .nullable()
    .or(z.literal('')),
  attachmentUrl: z
    .string()
    .url('Nevažeći URL priloga')
    .optional()
    .nullable()
    .or(z.literal('')),
});

/**
 * Ticket status update schema
 */
export const ticketStatusSchema = z.object({
  status: z
    .enum(['Novo', 'U radu', 'Na čekanju', 'Riješeno', 'Zatvoreno'], {
      errorMap: () => ({ message: 'Odaberite valjani status' })
    })
});

/**
 * Comment schema
 */
export const commentSchema = z.object({
  content: z
    .string()
    .min(1, 'Komentar je obavezan')
    .max(2000, 'Komentar može imati najviše 2000 znakova')
});

export default {
  ticketSchema,
  ticketStatusSchema,
  commentSchema
};
