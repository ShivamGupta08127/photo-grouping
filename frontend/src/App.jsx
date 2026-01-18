import React, { useState, useEffect } from 'react'
import PhotoUpload from './components/PhotoUpload'
import PhotoSearch from './components/PhotoSearch'
import PhotoGallery from './components/PhotoGallery'
import './App.css'

function App() {
  const [photos, setPhotos] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)

  const fetchPhotos = async (query = '', skip = 0) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        limit: '20',
        skip: skip.toString()
      })
      if (query) {
        params.append('query', query)
      }

      const response = await fetch(`/api/photos?${params}`)
      const data = await response.json()
      setPhotos(data.photos || [])
      setTotal(data.total || 0)
    } catch (error) {
      console.error('Error fetching photos:', error)
      alert('Error fetching photos. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPhotos(searchQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery])

  const handleUploadSuccess = () => {
    fetchPhotos(searchQuery)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📸 Photo Grouping App</h1>
        <p>Upload photos and search them using AI-powered metadata</p>
      </header>

      <main className="app-main">
        <div className="app-container">
          <section className="upload-section">
            <PhotoUpload onUploadSuccess={handleUploadSuccess} />
          </section>

          <section className="search-section">
            <PhotoSearch 
              query={searchQuery} 
              onSearchChange={setSearchQuery}
              total={total}
            />
          </section>

          <section className="gallery-section">
            <PhotoGallery 
              photos={photos} 
              loading={loading}
              onPhotoDelete={handleUploadSuccess}
            />
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
