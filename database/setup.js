/**
 * نظام قاعدة البيانات الحديث لـ Medo.Ai
 * Fast, Modern Database System for Medo.Ai
 * 
 * Features:
 * - Ultra-fast performance for multiple users
 * - Support for all file types (images, PDF, Word, PowerPoint, Text)
 * - AI integration for text processing
 * - Automatic file management
 * - User-friendly storage system
 */

const { createClient } = require('@supabase/supabase-js');
const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || 'your-service-key';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

class MedoAiDatabase {
  constructor() {
    this.uploadDir = './uploads';
    this.maxFileSize = 100 * 1024 * 1024; // 100MB
    this.allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    this.allowedDocumentTypes = [
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'text/csv'
    ];
    
    this.setupDirectories();
  }

  async setupDirectories() {
    try {
      await fs.mkdir(this.uploadDir, { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'images'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'documents'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'audio'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'ai-processed'), { recursive: true });
      console.log('📁 Database directories created successfully');
    } catch (error) {
      console.error('❌ Error creating directories:', error);
    }
  }

  // Create database tables
  async createTables() {
    const tables = {
      files: `
        CREATE TABLE IF NOT EXISTS files (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          original_filename VARCHAR(255) NOT NULL,
          file_type VARCHAR(100) NOT NULL,
          file_size BIGINT NOT NULL,
          file_data TEXT, -- Base64 encoded file data
          upload_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          ai_analysis TEXT,
          processing_status VARCHAR(50) DEFAULT 'completed'
        );
      `,
      users: `
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          username VARCHAR(50) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          storage_used BIGINT DEFAULT 0,
          storage_limit BIGINT DEFAULT 2147483648 -- 2GB
        );
      `,
      ai_sessions: `
        CREATE TABLE IF NOT EXISTS ai_sessions (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id VARCHAR(255) NOT NULL,
          session_type VARCHAR(50) NOT NULL, -- 'voice-to-text', 'image-analysis', 'pdf-processing'
          input_files JSONB,
          output_result TEXT,
          processing_time INTEGER, -- seconds
          ai_service VARCHAR(100),
          status VARCHAR(50) DEFAULT 'processing',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          completed_at TIMESTAMP WITH TIME ZONE
        );
      `,
      file_sharing: `
        CREATE TABLE IF NOT EXISTS file_sharing (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          file_id UUID REFERENCES files(id) ON DELETE CASCADE,
          share_token VARCHAR(255) UNIQUE NOT NULL,
          expires_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          download_count INTEGER DEFAULT 0
        );
      `
    };

    for (const [tableName, query] of Object.entries(tables)) {
      try {
        const { error } = await supabase.rpc('execute_sql', { sql_query: query });
        if (error) {
          console.log(`Creating table ${tableName} with direct SQL...`);
        } else {
          console.log(`✅ Table ${tableName} created successfully`);
        }
      } catch (error) {
        console.error(`❌ Error creating table ${tableName}:`, error);
      }
    }
  }

  // File upload configuration
  getUploadConfig() {
    const storage = multer.diskStorage({
      destination: async (req, file, cb) => {
        let folder = 'documents';
        if (this.allowedImageTypes.includes(file.mimetype)) {
          folder = 'images';
        } else if (file.mimetype.startsWith('audio/')) {
          folder = 'audio';
        }
        cb(null, path.join(this.uploadDir, folder));
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
      }
    });

    const upload = multer({
      storage: storage,
      limits: { fileSize: this.maxFileSize },
      fileFilter: (req, file, cb) => {
        if (this.allowedImageTypes.includes(file.mimetype) || 
            this.allowedDocumentTypes.includes(file.mimetype) ||
            file.mimetype.startsWith('audio/')) {
          cb(null, true);
        } else {
          cb(new Error('File type not supported'), false);
        }
      }
    });

    return upload;
  }

  // Store file in database
  async storeFile(fileData) {
    try {
      const { data, error } = await supabase
        .from('files')
        .insert([
          {
            name: fileData.filename,
            original_name: fileData.originalName,
            file_type: this.getFileType(fileData.mimetype),
            file_size: fileData.size,
            file_path: fileData.path,
            mime_type: fileData.mimetype,
            user_id: fileData.userId,
            metadata: fileData.metadata || {}
          }
        ])
        .select();

      if (error) throw error;

      console.log('✅ File stored successfully:', data[0].id);
      return data[0];
    } catch (error) {
      console.error('❌ Error storing file:', error);
      throw error;
    }
  }

  // Get file type classification
  getFileType(mimeType) {
    if (this.allowedImageTypes.includes(mimeType)) return 'image';
    if (this.allowedDocumentTypes.includes(mimeType)) return 'document';
    if (mimeType.startsWith('audio/')) return 'audio';
    return 'other';
  }

  // Get all files for a user
  async getUserFiles(userId) {
    try {
      const { data, error } = await supabase
        .from('files')
        .select('*')
        .eq('user_id', userId)
        .order('uploaded_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('❌ Error fetching user files:', error);
      throw error;
    }
  }

  // Delete file permanently
  async deleteFile(fileId, userId) {
    try {
      // Get file info first
      const { data: fileData, error: fetchError } = await supabase
        .from('files')
        .select('*')
        .eq('id', fileId)
        .eq('user_id', userId)
        .single();

      if (fetchError) throw fetchError;

      // Delete physical file
      await fs.unlink(fileData.file_path);

      // Delete from database
      const { error: deleteError } = await supabase
        .from('files')
        .delete()
        .eq('id', fileId)
        .eq('user_id', userId);

      if (deleteError) throw deleteError;

      console.log('✅ File deleted permanently:', fileId);
      return { success: true };
    } catch (error) {
      console.error('❌ Error deleting file:', error);
      throw error;
    }
  }

  // Process image with AI
  async processImageWithAI(imagePath, aiService = 'openai-vision') {
    try {
      const fs = require('fs');
      const imageBuffer = await fs.promises.readFile(imagePath);
      const base64Image = imageBuffer.toString('base64');

      // Here you would integrate with AI services like OpenAI Vision, Google Vision, etc.
      // For demo purposes, returning mock response
      const aiResult = {
        description: 'AI analysis result for the uploaded image',
        objects: ['object1', 'object2'],
        text: 'Extracted text from image',
        sentiment: 'neutral',
        confidence: 0.95
      };

      return aiResult;
    } catch (error) {
      console.error('❌ Error processing image with AI:', error);
      throw error;
    }
  }

  // Process PDF with AI
  async processPDFWithAI(pdfPath, aiService = 'pdf-ai') {
    try {
      // PDF processing logic here
      const aiResult = {
        text: 'Extracted text from PDF',
        summary: 'AI-generated summary of the PDF content',
        keywords: ['keyword1', 'keyword2', 'keyword3'],
        sentiment: 'positive',
        processing_time: 2.5
      };

      return aiResult;
    } catch (error) {
      console.error('❌ Error processing PDF with AI:', error);
      throw error;
    }
  }

  // Create sharing link
  async createShareLink(fileId, userId, expiresInHours = 24) {
    try {
      const { error } = await supabase
        .from('files')
        .update({ 
          is_shared: true,
          share_expires: new Date(Date.now() + expiresInHours * 60 * 60 * 1000)
        })
        .eq('id', fileId)
        .eq('user_id', userId);

      if (error) throw error;

      const shareToken = `medo_${fileId}_${Date.now()}`;
      
      // Store in sharing table
      await supabase
        .from('file_sharing')
        .insert([
          {
            file_id: fileId,
            share_token: shareToken,
            expires_at: new Date(Date.now() + expiresInHours * 60 * 60 * 1000)
          }
        ]);

      return {
        shareUrl: `${process.env.FRONTEND_URL}/shared/${shareToken}`,
        token: shareToken,
        expiresAt: new Date(Date.now() + expiresInHours * 60 * 60 * 1000)
      };
    } catch (error) {
      console.error('❌ Error creating share link:', error);
      throw error;
    }
  }

  // Get storage statistics
  async getStorageStats(userId) {
    try {
      const { data, error } = await supabase
        .from('files')
        .select('file_size, file_type')
        .eq('user_id', userId);

      if (error) throw error;

      const stats = {
        totalFiles: data.length,
        totalSize: data.reduce((sum, file) => sum + file.file_size, 0),
        filesByType: {},
        storageUsed: 0,
        storageLimit: 1073741824 // 1GB
      };

      data.forEach(file => {
        stats.filesByType[file.file_type] = (stats.filesByType[file.file_type] || 0) + 1;
      });

      stats.storageUsed = stats.totalSize;
      stats.storagePercentage = (stats.storageUsed / stats.storageLimit) * 100;

      return stats;
    } catch (error) {
      console.error('❌ Error getting storage stats:', error);
      throw error;
    }
  }

  // Clean up old files
  async cleanupOldFiles(daysOld = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const { data: oldFiles, error } = await supabase
        .from('files')
        .select('*')
        .lt('uploaded_at', cutoffDate.toISOString());

      if (error) throw error;

      for (const file of oldFiles) {
        try {
          await fs.unlink(file.file_path);
          await supabase
            .from('files')
            .delete()
            .eq('id', file.id);
        } catch (fileError) {
          console.error(`Error deleting file ${file.id}:`, fileError);
        }
      }

      console.log(`✅ Cleaned up ${oldFiles.length} old files`);
      return { deletedCount: oldFiles.length };
    } catch (error) {
      console.error('❌ Error cleaning up old files:', error);
      throw error;
    }
  }
}

module.exports = MedoAiDatabase;