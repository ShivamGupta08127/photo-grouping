import React, { useState } from 'react'
import './PhotoCard.css'

function PhotoCard({ photo, onDelete, isDeleting }) {
  const [expanded, setExpanded] = useState(false)
  const [imageError, setImageError] = useState(false)

  const metadata = photo.metadata || {}

  const handleDelete = (e) => {
    e.stopPropagation()
    if (onDelete) {
      onDelete(photo.id)
    }
  }

  // Construct image URL - serve from backend uploads directory
  const imageUrl = photo.filepath.startsWith('http')
    ? photo.filepath
    : photo.filepath.startsWith('uploads')
    ? `http://localhost:8000/${photo.filepath}`
    : `http://localhost:8000/uploads/${photo.filename}`

  return (
    <div className={`photo-card ${expanded ? 'expanded' : ''}`}>
      <div
        className="photo-image-container"
        onClick={() => setExpanded(!expanded)}
      >
        {!imageError ? (
          <img
            src={imageUrl}
            alt={metadata.description || photo.filename}
            onError={() => setImageError(true)}
            className="photo-image"
          />
        ) : (
          <div className="image-error">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <p>Image not available</p>
          </div>
        )}
        <button
          className="delete-button"
          onClick={handleDelete}
          disabled={isDeleting}
          title="Delete photo"
        >
          {isDeleting ? '...' : '✕'}
        </button>
      </div>

      <div className="photo-info">
        <h3 className="photo-filename" title={photo.filename}>
          {photo.filename}
        </h3>

        {expanded && (
          <div className="photo-metadata">
            {metadata.description && (
              <div className="metadata-item">
                <strong>Description:</strong>
                <p>{metadata.description}</p>
              </div>
            )}

            {metadata.tags && metadata.tags.length > 0 && (
              <div className="metadata-item">
                <strong>Tags:</strong>
                <div className="tags-container">
                  {metadata.tags.map((tag, index) => (
                    <span key={index} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {metadata.location && (
              <div className="metadata-item">
                <strong>Location:</strong>
                <p>{metadata.location}</p>
              </div>
            )}

            {metadata.objects && metadata.objects.length > 0 && (
              <div className="metadata-item">
                <strong>Objects:</strong>
                <p>{metadata.objects.join(', ')}</p>
              </div>
            )}

            {metadata.people && metadata.people.length > 0 && (
              <div className="metadata-item">
                <strong>People:</strong>
                <p>{metadata.people.join(', ')}</p>
              </div>
            )}

            {metadata.colors && metadata.colors.length > 0 && (
              <div className="metadata-item">
                <strong>Colors:</strong>
                <div className="colors-container">
                  {metadata.colors.map((color, index) => (
                    <span key={index} className="color-tag" style={{ backgroundColor: color.toLowerCase() }}>
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {metadata.extracted_by && (
              <div className="metadata-item">
                <small>Extracted by: {metadata.extracted_by}</small>
              </div>
            )}
          </div>
        )}

        <button
          className="expand-button"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '▼ Less' : '▶ More'}
        </button>
      </div>
    </div>
  )
}

export default PhotoCard
