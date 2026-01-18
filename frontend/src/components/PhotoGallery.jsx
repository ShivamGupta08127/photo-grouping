import React, { useState } from 'react'
import axios from 'axios'
import PhotoCard from './PhotoCard'
import './PhotoGallery.css'

function PhotoGallery({ photos, loading, onPhotoDelete }) {
  const [deleting, setDeleting] = useState(null)

  const handleDelete = async (photoId) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) {
      return
    }

    setDeleting(photoId)
    try {
      await axios.delete(`/api/photos/${photoId}`)
      if (onPhotoDelete) {
        onPhotoDelete()
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Error deleting photo. Please try again.')
    } finally {
      setDeleting(null)
    }
  }

  if (loading) {
    return (
      <div className="photo-gallery">
        <h2>Photo Gallery</h2>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading photos...</p>
        </div>
      </div>
    )
  }

  if (photos.length === 0) {
    return (
      <div className="photo-gallery">
        <h2>Photo Gallery</h2>
        <div className="empty-state">
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <p>No photos found. Upload your first photo to get started!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="photo-gallery">
      <h2>Photo Gallery</h2>
      <div className="gallery-grid">
        {photos.map((photo) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            onDelete={handleDelete}
            isDeleting={deleting === photo.id}
          />
        ))}
      </div>
    </div>
  )
}

export default PhotoGallery
