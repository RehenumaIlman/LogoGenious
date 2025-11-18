// In LogoSearch.jsx - REPLACE the current component with this:
import React, { useState } from 'react'

const LogoSearch = ({ onTemplateSelect }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const searchLogos = async () => {
    if (!query.trim()) return
    
    setLoading(true)
    setError('')
    try {
      const response = await fetch('http://localhost:8000/search_by_text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: query,
          num_results: 12
        }),
      })
      
      const data = await response.json()
      if (data.error) {
        setError(data.error)
      } else {
        setResults(data.results || [])
      }
    } catch (error) {
      console.error('Search error:', error)
      setError('Error searching logos. Make sure the backend is running on port 8000.')
    } finally {
      setLoading(false)
    }
  }

  const handleUseTemplate = (template) => {
    // Send template data to parent component for editing
    if (onTemplateSelect) {
      onTemplateSelect(template)
    }
  }

  const sampleQueries = [
    "modern tech startup logo",
    "coffee shop minimalist design", 
    "fitness brand strong emblem",
    "restaurant elegant logo",
    "eco-friendly company nature inspired"
  ]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          AI-Powered Logo Search
        </h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Describe your ideal logo and discover professionally designed concepts with our AI
        </p>
      </div>

      {/* Search Input */}
      <div className="max-w-2xl mx-auto">
        <div className="flex gap-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe your logo (e.g., 'modern tech startup with blue colors')"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            onKeyPress={(e) => e.key === 'Enter' && searchLogos()}
          />
          <button
            onClick={searchLogos}
            disabled={loading}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {/* Sample Queries */}
        <div className="mt-4">
          <p className="text-sm text-gray-500 mb-2">Try these examples:</p>
          <div className="flex flex-wrap gap-2">
            {sampleQueries.map((sample, index) => (
              <button
                key={index}
                onClick={() => setQuery(sample)}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div>
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">
            Found {results.length} logo concepts
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {results.map((result, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="aspect-square bg-gray-100 flex items-center justify-center p-4">
                  <img 
                    src={`http://localhost:8000${result.image_path}`}
                    alt={result.text}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'block'
                    }}
                  />
                  <div className="text-gray-400 text-sm text-center hidden">
                    Logo preview not available
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{result.text}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-blue-600 font-medium">
                      {Math.round(result.similarity * 100)}% match
                    </span>
                    <button 
                      onClick={() => handleUseTemplate(result)}
                      className="text-xs bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Edit This Template
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Searching through our logo database...</p>
        </div>
      )}
    </div>
  )
}

export default LogoSearch