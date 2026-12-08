/**
 * Announcement Validation Schemas
 * Zod schemas for announcement forms
 * Requirements: 3.1, 3.4, 3.5, 12.1, 12.6
 */

import { z } from 'zod';

/**
 * Announcement creation/edit schema
 * Validates all fields for announcement form
 */
export const announcementSchema = z.object({
  title: z
    .string()
    .min(1, 'Naslov je obavezan')
    .max(255, 'Naslov može imati najviše 255 znakova'),
  content: z
    .string()
    .min(1, 'Sadržaj je obavezan')
    .max(10000, 'Sadržaj može imati najviše 10000 znakova'),
  categoryId: z
    .string()
    .optional()
    .refine(
      (val) => {
        // Empty string or undefined is allowed (no category selected)
        if (!val || val === '') return true;
        // Otherwise must be a valid UUID
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return uuidRegex.test(val);
      },
      { message: 'Odaberite valjanu kategoriju' }
    )
    .transform(val => val === '' || !val ? null : val),
  imageUrl: z
    .preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().url('Unesite valjani URL slike').nullable()
    )
    .optional()
    .nullable()
    .refine(
      (url) => {
        if (!url) return true; // Allow empty
        // Validate image format
        const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        return validExtensions.some(ext => url.toLowerCase().includes(ext));
      },
      {
        message: 'Slika mora biti u formatu JPG, PNG, GIF ili WebP'
      }
    )
});

/**
 * Announcement publish schema
 */
export const announcementPublishSchema = z.object({
  isPublished: z.boolean({
    errorMap: () => ({ message: 'Odaberite valjani status objave' })
  })
});

/**
 * Category creation/edit schema
 */
export const categorySchema = z.object({
  name: z
    .string()
    .min(1, 'Naziv je obavezan')
    .max(100, 'Naziv može imati najviše 100 znakova'),
  description: z
    .string()
    .max(500, 'Opis može imati najviše 500 znakova')
    .optional()
    .nullable(),
  color: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Unesite valjani HEX kod boje (npr. #FF5733)')
    .optional()
    .nullable()
});

export default {
  announcementSchema,
  announcementPublishSchema,
  categorySchema
};
