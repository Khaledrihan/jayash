"use client";

import React, { useState } from 'react';

interface FileUploadProps {
  onUpload: (url: string, isVideo?: boolean) => void;
  currentUrl?: string;
  label: string;
  accept?: string;
  className?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ 
  onUpload, 
  currentUrl, 
  label, 
  accept = "image/*,video/*,.mp4,.mov,.avi,.webm",
  className = ""
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Compress image before uploading
  const compressImage = async (file: File): Promise<File> => {
    // Only compress images, not videos
    if (!file.type.startsWith('image/')) {
      return file;
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Resize if image is too large (max 1920px width)
          const maxWidth = 1920;
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Convert to blob with 85% quality
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                console.log(`🗜️ Compressed: ${(file.size / 1024 / 1024).toFixed(2)}MB → ${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`);
                resolve(compressedFile);
              } else {
                resolve(file);
              }
            },
            'image/jpeg',
            0.85
          );
        };
      };
    });
  };

  // Handle file selection
  const handleFileSelect = async (file: File) => {
    if (!file) return;

    console.log('📁 Selected file:', {
      name: file.name,
      type: file.type,
      size: file.size,
      lastModified: file.lastModified
    });

    setUploading(true);

    try {
      // Compress image before uploading
      const processedFile = await compressImage(file);
      // Detect if file is video
      const isVideo = processedFile.type.startsWith('video/') || 
                   processedFile.name.toLowerCase().includes('.mp4') ||
                   processedFile.name.toLowerCase().includes('.mov') ||
                   processedFile.name.toLowerCase().includes('.avi') ||
                   processedFile.name.toLowerCase().includes('.webm');
      
      const resourceType = isVideo ? 'video' : 'image';

      console.log('📹 File type check:', {
        fileName: processedFile.name,
        fileType: processedFile.type,
        isVideo: isVideo,
        resourceType: resourceType,
        fileSize: `${(processedFile.size / 1024 / 1024).toFixed(2)}MB`
      });

      // STEP 1: Get presigned URL from our API
      console.log('🔑 Requesting presigned URL...');
      const presignedResponse = await fetch('/api/s3-presigned-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: processedFile.name,
          fileType: processedFile.type,
          fileSize: processedFile.size
        })
      });

      if (!presignedResponse.ok) {
        const errorData = await presignedResponse.json();
        throw new Error(errorData?.error || 'Failed to get upload URL');
      }

      const { presignedUrl, publicUrl, resourceType: uploadResourceType } = await presignedResponse.json();
      console.log('✅ Got presigned URL');
      console.log('🔗 Public URL will be:', publicUrl);

      // STEP 2: Upload directly to S3 using presigned URL with progress tracking
      console.log('☁️ Uploading directly to S3...');
      const uploadStartTime = Date.now();
      
      // Use XMLHttpRequest for progress tracking
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        // Track upload progress
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(percentComplete);
            console.log(`📊 Upload progress: ${percentComplete}%`);
          }
        });
        
        // Handle completion
        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            resolve();
          } else {
            reject(new Error(`S3 upload failed: ${xhr.statusText}`));
          }
        });
        
        // Handle errors
        xhr.addEventListener('error', () => {
          reject(new Error('Network error during upload'));
        });
        
        xhr.addEventListener('abort', () => {
          reject(new Error('Upload cancelled'));
        });
        
        // Start upload
        xhr.open('PUT', presignedUrl);
        xhr.setRequestHeader('Content-Type', processedFile.type);
        xhr.send(processedFile);
      });

      const uploadDuration = ((Date.now() - uploadStartTime) / 1000).toFixed(2);
      console.log(`⚡ Upload completed in ${uploadDuration} seconds`);

      // Determine if it's a video
      const uploadedIsVideo = uploadResourceType === 'video' || isVideo;
      
      console.log('✅ Upload complete:', { 
        url: publicUrl,
        resource_type: uploadResourceType,
        file_type: file.type,
        isVideo: uploadedIsVideo,
        duration: `${uploadDuration}s`
      });
      
      onUpload(publicUrl, uploadedIsVideo);
      alert(`✅ ${uploadedIsVideo ? 'Video' : 'Image'} uploaded successfully in ${uploadDuration}s!`);
      
    } catch (error) {
      console.error('💥 Error uploading file:', error);
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      alert(`❌ Error uploading file: ${errorMsg}\n\nCheck browser console (F12) for more details.`);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Handle drag and drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  // Handle file input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
      // Reset the input value to allow re-uploading the same file
      e.target.value = '';
    }
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-black dark:text-white mb-2">
        {label}
      </label>
      
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-300 ${
          dragOver 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {uploading ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-2 text-black dark:text-white">Uploading... {uploadProgress}%</span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-blue-500 h-full transition-all duration-300 ease-out"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              Please wait, this may take a minute for large files...
            </p>
          </div>
        ) : currentUrl ? (
          <div>
            {/* Preview uploaded file */}
            <div className="mb-4">
              {currentUrl.includes('.mp4') || currentUrl.includes('.mov') || currentUrl.includes('.avi') || currentUrl.includes('.webm') || currentUrl.includes('video') ? (
                <video 
                  src={currentUrl} 
                  className="max-w-full h-32 mx-auto rounded-lg object-cover"
                  controls
                  preload="metadata"
                />
              ) : (
                <img 
                  src={currentUrl} 
                  alt="Preview" 
                  className="max-w-full h-32 mx-auto rounded-lg object-cover"
                />
              )}
            </div>
            <p className="text-green-600 dark:text-green-400 text-sm mb-2">✅ File uploaded</p>
            <button
              type="button"
              onClick={() => document.getElementById(`file-input-${label}`)?.click()}
              className="bg-black border border-white text-white px-4 py-2 rounded-lg transition-colors duration-300"
            >
              Change File
            </button>
          </div>
        ) : (
          <div>
            <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="text-black dark:text-white mb-2">
              <span className="font-medium">Click to upload</span> or drag and drop
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Images: PNG, JPG, GIF | Videos: MP4, MOV
            </p>
            {label.toLowerCase().includes('product') && (
              <p className="text-blue-500 dark:text-blue-400 text-xs mt-1 font-medium">
                💡 Optimal: 1080×1350px for best display
              </p>
            )}
            <button
              type="button"
              onClick={() => document.getElementById(`file-input-${label}`)?.click()}
              className="mt-4 bg-black border border-white text-white px-4 py-2 rounded-lg transition-colors duration-300"
            >
              Choose File
            </button>
          </div>
        )}
        
        {/* Hidden file input */}
        <input
          id={`file-input-${label}`}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default FileUpload;



