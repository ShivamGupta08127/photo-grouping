import React, { useState, useEffect, useRef } from 'react'
import './PhotoSearch.css'

function PhotoSearch({ query, onSearchChange, total }) {
  const [searchTerm, setSearchTerm] = useState(query || '')
  const debounceTimer = useRef(null)

  useEffect(() => {
    if (query !== searchTerm) {
      setSearchTerm(query || '')
    }
  }, [query])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearchChange(searchTerm)
  }

  const handleChange = (e) => {
    const value = e.target.value
    setSearchTerm(value)
    
    // Clear existing timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }
    
    // Debounce search for better UX
    debounceTimer.current = setTimeout(() => {
      onSearchChange(value)
    }, 500)
  }

  return (
    <div className="photo-search">
      <h2>Search Photos</h2>
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-container">
          <svg
            className="search-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search by description, tags, location, objects..."
            value={searchTerm}
            onChange={handleChange}
            className="search-input"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                onSearchChange('')
              }}
              className="clear-button"
            >
              ✕
            </button>
          )}
        </div>
        <button type="submit" className="search-button">
          Search
        </button>
      </form>
      {total !== undefined && (
        <p className="search-results-count">
          {total} {total === 1 ? 'photo' : 'photos'} found
        </p>
      )}
    </div>
  )
}

export default PhotoSearch
