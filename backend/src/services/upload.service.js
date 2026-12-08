/**
 * Upload Service
 * Handles file uploads to Supabase Storage
 * Requirements: 2.1 - Ticket attachment support
 */

import supabase from '../config/database.js';
import logger from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

const TICKET_ATTACHMENTS_BUCKET = 'ticket-attachments';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf'
];

/**
 * Upload file to Supabase Storage
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} fileName - Original file name
 * @param {string} mimeType - File MIME type
 * @param {string} userId - User ID for organizing uploads
 * @returns {Promise<string>} Public URL of uploaded file
 */
export async function uploadFile(fileBuffer, fileName, mimeType, userId) {
  try {
    // Validate file size
    if (fileBuffer.length > MAX_FILE_SIZE) {
      throw new Error('Datoteka je prevelika. Maksimalna veličina je 5MB.');
    }

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
      throw new Error('Nepodržani format datoteke. Dozvoljeni formati: JPEG, PNG, GIF, WebP, PDF');
    }

    // Generate unique file name
    const fileExtension = fileName.split('.').pop();
    const uniqueFileName = `${userId}/${uuidv4()}.${fileExtension}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase
      .storage
      .from(TICKET_ATTACHMENTS_BUCKET)
      .upload(uniqueFileName, fileBuffer, {
        contentType: mimeType,
        upsert: false
      });

    if (error) {
      logger.error('Supabase storage upload error:', error);
      throw new Error(`Greška pri učitavanju datoteke: ${error.message}`);
    }

    // Get public URL
    const { data: urlData } = supabase
      .storage
      .from(TICKET_ATTACHMENTS_BUCKET)
      .getPublicUrl(uniqueFileName);

    if (!urlData?.publicUrl) {
      throw new Error('Greška pri generiranju URL-a datoteke');
    }

    logger.info(`File uploaded successfully: ${uniqueFileName}`);
    return urlData.publicUrl;

  } catch (error) {
    logger.error('Upload service error:', error);
    throw error;
  }
}

/**
 * Delete file from Supabase Storage
 * @param {string} fileUrl - Public URL of the file to delete
 * @returns {Promise<boolean>} Success status
 */
export async function deleteFile(fileUrl) {
  try {
    // Extract file path from URL
    const urlParts = fileUrl.split(`${TICKET_ATTACHMENTS_BUCKET}/`);
    if (urlParts.length < 2) {
      throw new Error('Nevažeći URL datoteke');
    }
    
    const filePath = urlParts[1];

    const { error } = await supabase
      .storage
      .from(TICKET_ATTACHMENTS_BUCKET)
      .remove([filePath]);

    if (error) {
      logger.error('Supabase storage delete error:', error);
      throw new Error(`Greška pri brisanju datoteke: ${error.message}`);
    }

    logger.info(`File deleted successfully: ${filePath}`);
    return true;

  } catch (error) {
    logger.error('Delete file error:', error);
    throw error;
  }
}

/**
 * Initialize storage bucket (call this on app startup)
 * Creates the bucket if it doesn't exist
 */
export async function initializeStorage() {
  try {
    // Check if bucket exists
    const { data: buckets, error: listError } = await supabase
      .storage
      .listBuckets();

    if (listError) {
      logger.error('Error listing buckets:', listError);
      return;
    }

    const bucketExists = buckets.some(b => b.name === TICKET_ATTACHMENTS_BUCKET);

    if (!bucketExists) {
      // Create bucket
      const { error: createError } = await supabase
        .storage
        .createBucket(TICKET_ATTACHMENTS_BUCKET, {
          public: true,
          fileSizeLimit: MAX_FILE_SIZE
        });

      if (createError) {
        logger.error('Error creating bucket:', createError);
      } else {
        logger.info(`Storage bucket created: ${TICKET_ATTACHMENTS_BUCKET}`);
      }
    } else {
      logger.info(`Storage bucket exists: ${TICKET_ATTACHMENTS_BUCKET}`);
    }

  } catch (error) {
    logger.error('Initialize storage error:', error);
  }
}
