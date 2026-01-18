import React, { useState } from 'react'
import axios from 'axios'
import './PhotoUpload.css'

function PhotoUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        alert('Please select an image file')
        return
      }
      setFile(selectedFile)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      alert('Please select a file')
      return
    }

    setUploading(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await axios.post('/api/photos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          setUploadProgress(percentCompleted)
        },
      })

      alert('Photo uploaded successfully!')
      setFile(null)
      setPreview(null)
      setUploadProgress(0)
      if (onUploadSuccess) {
        onUploadSuccess()
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert(
        error.response?.data?.detail || 'Error uploading photo. Please try again.'
      )
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="photo-upload">
      <h2>Upload Photo</h2>
      <div className="upload-area">
        {preview ? (
          <div className="preview-container">
            <img src={preview} alt="Preview" className="preview-image" />
            <button
              className="remove-preview"
              onClick={() => {
                setFile(null)
                setPreview(null)
              }}
            >
              ✕
            </button>
          </div>
        ) : (
          <label className="upload-label">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="file-input"
            />
            <div className="upload-placeholder">
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <p>Click to select or drag and drop</p>
              <p className="upload-hint">Supports: JPG, PNG, GIF, WebP</p>
            </div>
          </label>
        )}
      </div>

      {file && (
        <div className="upload-actions">
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="upload-button"
          >
            {uploading ? `Uploading... ${uploadProgress}%` : 'Upload Photo'}
          </button>
          {uploading && (
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default PhotoUpload
