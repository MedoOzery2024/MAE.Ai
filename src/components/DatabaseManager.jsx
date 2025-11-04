/**
 * Database Integration Component for Medo.Ai Frontend
 * Modern, Fast Database Management System
 */

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  Upload, 
  Download, 
  Trash2, 
  FileImage, 
  FileText, 
  File, 
  Share2, 
  Database, 
  Brain,
  Clock,
  BarChart3,
  FolderOpen
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

class DatabaseManager {
  constructor() {
    this.userId = localStorage.getItem('medo_ai_user_id') || this.generateUserId();
    localStorage.setItem('medo_ai_user_id', this.userId);
    this.cache = new Map();
  }

  generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  async uploadFiles(files, metadata = {}) {
    try {
      const formData = new FormData();
      formData.append('userId', this.userId);
      
      files.forEach(file => {
        formData.append('files', file);
      });

      Object.keys(metadata).forEach(key => {
        formData.append(key, metadata[key]);
      });

      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      this.clearCache();
      return response.data;
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error(error.response?.data?.error || 'Upload failed');
    }
  }

  async getUserFiles() {
    try {
      const cacheKey = `files_${this.userId}`;
      
      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }

      const response = await axios.get(`${API_BASE_URL}/files/${this.userId}`, {
        timeout: 10000,
      });

      const files = response.data.files || [];
      this.cache.set(cacheKey, files);
      return files;
    } catch (error) {
      console.error('Get files error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch files');
    }
  }

  async deleteFile(fileId) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/files/${fileId}/${this.userId}`, {
        timeout: 10000,
      });

      this.clearCache();
      return response.data;
    } catch (error) {
      console.error('Delete file error:', error);
      throw new Error(error.response?.data?.error || 'Failed to delete file');
    }
  }

  async processWithAI(fileId, filePath, fileType, aiService = 'default') {
    try {
      const response = await axios.post(`${API_BASE_URL}/ai/process`, {
        fileId,
        filePath,
        fileType,
        aiService,
      }, {
        timeout: 30000,
      });

      this.clearCache();
      return response.data;
    } catch (error) {
      console.error('AI processing error:', error);
      throw new Error(error.response?.data?.error || 'AI processing failed');
    }
  }

  async voiceToText(audioData, language = 'ar-SA') {
    try {
      const response = await axios.post(`${API_BASE_URL}/voice-to-text`, {
        audioData,
        userId: this.userId,
        language,
      }, {
        timeout: 30000,
      });

      return response.data;
    } catch (error) {
      console.error('Voice-to-text error:', error);
      throw new Error(error.response?.data?.error || 'Voice-to-text failed');
    }
  }

  async summarizeText(text, maxLength = 200) {
    try {
      const response = await axios.post(`${API_BASE_URL}/ai/summarize`, {
        text,
        userId: this.userId,
        maxLength,
      }, {
        timeout: 15000,
      });

      return response.data;
    } catch (error) {
      console.error('Summarize error:', error);
      throw new Error(error.response?.data?.error || 'Summarization failed');
    }
  }

  async createShareLink(fileId, expiresInHours = 24) {
    try {
      const response = await axios.post(`${API_BASE_URL}/share`, {
        fileId,
        userId: this.userId,
        expiresInHours,
      }, {
        timeout: 10000,
      });

      return response.data;
    } catch (error) {
      console.error('Share link error:', error);
      throw new Error(error.response?.data?.error || 'Failed to create share link');
    }
  }

  async getStorageStats() {
    try {
      const response = await axios.get(`${API_BASE_URL}/storage/stats/${this.userId}`, {
        timeout: 10000,
      });

      return response.data;
    } catch (error) {
      console.error('Storage stats error:', error);
      throw new Error(error.response?.data?.error || 'Failed to get storage stats');
    }
  }

  async downloadFile(fileId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/files/download/${fileId}`, {
        responseType: 'blob',
        timeout: 30000,
      });

      return response.data;
    } catch (error) {
      console.error('Download error:', error);
      throw new Error(error.response?.data?.error || 'Failed to download file');
    }
  }

  clearCache() {
    this.cache.clear();
  }
}

// React Component for Database Management
const DatabaseManagerComponent = () => {
  const [db] = useState(() => new DatabaseManager());
  const [files, setFiles] = useState([]);
  const [storageStats, setStorageStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [filesData, statsData] = await Promise.all([
        db.getUserFiles(),
        db.getStorageStats()
      ]);
      
      setFiles(filesData);
      setStorageStats(statsData.stats);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // File upload handler
  const handleFileUpload = async (event) => {
    const selectedFiles = Array.from(event.target.files);
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setError('');
    
    try {
      const result = await db.uploadFiles(selectedFiles);
      setSuccess(`${result.files.length} file(s) uploaded successfully`);
      await loadData();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // Delete file handler
  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الملف نهائياً؟')) return;

    try {
      await db.deleteFile(fileId);
      setSuccess('تم حذف الملف نهائياً');
      await loadData();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  // AI Process file
  const handleAIProcess = async (fileId, filePath, fileType) => {
    setLoading(true);
    try {
      await db.processWithAI(fileId, filePath, fileType);
      setSuccess('تمت المعالجة بالذكاء الاصطناعي بنجاح');
      await loadData();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Download file
  const handleDownloadFile = async (fileId) => {
    try {
      const blob = await db.downloadFile(fileId);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `file_${fileId}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      setSuccess('تم تحميل الملف بنجاح');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  // Create share link
  const handleCreateShare = async (fileId) => {
    try {
      const result = await db.createShareLink(fileId);
      await navigator.clipboard.writeText(result.shareUrl);
      setSuccess('تم إنشاء رابط المشاركة ونسخه للحافظة');
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  // Filter and search files
  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         file.original_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || file.file_type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  // Get file icon
  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'image':
        return <FileImage className="w-5 h-5 text-blue-500" />;
      case 'document':
        return <FileText className="w-5 h-5 text-green-500" />;
      case 'audio':
        return <File className="w-5 h-5 text-purple-500" />;
      default:
        return <File className="w-5 h-5 text-gray-500" />;
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="database-manager p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Database className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">إدارة قاعدة البيانات</h1>
              <p className="text-blue-100">نظام تخزين متقدم وسريع للملفات والذكاء الاصطناعي</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-blue-100">المستخدم</div>
            <div className="font-mono text-xs">{db.userId}</div>
          </div>
        </div>
      </div>

      {/* Storage Stats */}
      {storageStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-md border">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{storageStats.totalFiles}</div>
                <div className="text-gray-600 text-sm">إجمالي الملفات</div>
              </div>
              <FolderOpen className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-md border">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {formatFileSize(storageStats.totalSize)}
                </div>
                <div className="text-gray-600 text-sm">المساحة المستخدمة</div>
              </div>
              <BarChart3 className="w-8 h-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-md border">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {storageStats.storagePercentage.toFixed(1)}%
                </div>
                <div className="text-gray-600 text-sm">نسبة الاستخدام</div>
              </div>
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-md border">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {Object.keys(storageStats.filesByType).length}
                </div>
                <div className="text-gray-600 text-sm">أنواع الملفات</div>
              </div>
              <Brain className="w-8 h-8 text-orange-500" />
            </div>
          </div>
        </div>
      )}

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-md border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">رفع الملفات</h2>
          <Upload className="w-6 h-6 text-blue-500" />
        </div>
        
        <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
          <input
            type="file"
            multiple
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
            disabled={uploading}
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <Upload className="w-12 h-12 text-blue-400 mx-auto mb-4" />
            <div className="text-lg font-medium text-gray-700 mb-2">
              {uploading ? 'جاري الرفع...' : 'انقر لرفع الملفات'}
            </div>
            <div className="text-sm text-gray-500">
              يدعم: الصور (JPG, PNG, WebP), المستندات (PDF, Word, PowerPoint), النص
            </div>
          </label>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-md border p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="البحث في الملفات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">جميع الملفات</option>
              <option value="image">الصور</option>
              <option value="document">المستندات</option>
              <option value="audio">الصوتيات</option>
            </select>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
          {success}
        </div>
      )}

      {/* Files List */}
      <div className="bg-white rounded-lg shadow-md border">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            الملفات ({filteredFiles.length})
          </h2>
        </div>
        
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">جاري التحميل...</p>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Database className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>لا توجد ملفات حالياً</p>
            <p className="text-sm">ابدأ برفع ملفاتك الأولى</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredFiles.map((file) => (
              <div key={file.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    {getFileIcon(file.file_type)}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {file.original_name}
                      </div>
                      <div className="text-sm text-gray-500 space-x-2">
                        <span>{formatFileSize(file.file_size)}</span>
                        <span>•</span>
                        <span>{formatDate(file.uploaded_at)}</span>
                        {file.ai_processed && (
                          <>
                            <span>•</span>
                            <span className="text-green-600">معالج بالذكاء الاصطناعي</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleDownloadFile(file.id)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="تحميل"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleAIProcess(file.id, file.file_path, file.file_type)}
                      className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                      title="معالجة بالذكاء الاصطناعي"
                    >
                      <Brain className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleCreateShare(file.id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="مشاركة"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDeleteFile(file.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="حذف نهائي"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DatabaseManagerComponent;
export { DatabaseManager };