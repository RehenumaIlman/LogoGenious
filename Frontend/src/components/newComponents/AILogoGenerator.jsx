// src/components/new/AILogoGenerator.jsx - AI LOGO GENERATION
import React, { useState } from 'react'

const AILogoGenerator = ({ onEditLogo }) => {
  const [prompt, setPrompt] = useState('')
  const [generatedLogo, setGeneratedLogo] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [generationSettings, setGenerationSettings] = useState({
    width: 512,
    height: 512,
    steps: 20
  })

  const generateLogo = async () => {
    if (!prompt.trim()) {
      setError('Please enter a description for your logo')
      return
    }
    
    setLoading(true)
    setError('')
    setGeneratedLogo('')
    
    try {
      const response = await fetch('http://localhost:8000/generate_logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt,
          width: generationSettings.width,
          height: generationSettings.height,
          steps: generationSettings.steps
        }),
      })
      
      const data = await response.json()
      
      if (data.success && data.logo_url) {
        setGeneratedLogo(data.logo_url)
      } else {
        setError(data.error || 'Failed to generate logo. Please try again.')
      }
    } catch (error) {
      console.error('Generation error:', error)
      setError('Error connecting to AI service. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const downloadGeneratedLogo = () => {
    if (!generatedLogo) return
    
    const link = document.createElement('a')
    link.download = `ai-logo-${prompt.replace(/\s+/g, '-').toLowerCase()}.png`
    link.href = generatedLogo
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const openInEditor = () => {
    if (!generatedLogo) return
    
    // In a real implementation, you would pass this to your editor
    // For now, we'll download it
    alert('This would open the logo in the advanced editor for further customization')
    downloadGeneratedLogo()
  }

const examplePrompts = [
  "minimalist tech company with circuit pattern",
  "coffee shop with abstract coffee bean icon", 
  "fitness brand with strong geometric shapes in blue",
  "eco friendly company with leaf and water drop",
  "restaurant with elegant fork and knife monogram",
  "music studio with sound wave and note symbols",
  "book store with abstract book and glasses",
  "travel agency with mountain and airplane silhouette",
  "law firm with balanced scales icon",
  "bakery with wheat and rolling pin emblem"
]

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          AI Logo Generator
        </h2>
        <p className="text-xl text-gray-600">
          Describe your logo and our AI will create it for you
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Generate Logo</h3>
          
          <div className="space-y-6">
            {/* Prompt Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Describe Your Logo
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: modern tech company with blue colors and abstract shapes"
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Generation Settings */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Width: {generationSettings.width}px
                </label>
                <input
                  type="range"
                  min="256"
                  max="1024"
                  step="64"
                  value={generationSettings.width}
                  onChange={(e) => setGenerationSettings(prev => ({
                    ...prev,
                    width: parseInt(e.target.value)
                  }))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Height: {generationSettings.height}px
                </label>
                <input
                  type="range"
                  min="256"
                  max="1024"
                  step="64"
                  value={generationSettings.height}
                  onChange={(e) => setGenerationSettings(prev => ({
                    ...prev,
                    height: parseInt(e.target.value)
                  }))}
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quality: {generationSettings.steps} steps
              </label>
              <input
                type="range"
                min="10"
                max="50"
                value={generationSettings.steps}
                onChange={(e) => setGenerationSettings(prev => ({
                  ...prev,
                  steps: parseInt(e.target.value)
                }))}
                className="w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Higher steps = better quality but slower generation
              </p>
            </div>

            {/* Generate Button */}
            <button
              onClick={generateLogo}
              disabled={loading || !prompt.trim()}
              className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium transition-colors"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  AI is generating your logo...
                </div>
              ) : (
                '🎨 Generate Logo with AI'
              )}
            </button>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Example Prompts */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">Example Prompts:</h4>
              <div className="space-y-2">
                {examplePrompts.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setPrompt(example)}
                    className="block w-full text-left text-sm text-blue-700 hover:text-blue-900 p-2 rounded hover:bg-blue-100 transition-colors"
                  >
                    "{example}"
                  </button>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-2">💡 Generation Tips:</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Be specific about style (minimal, vintage, modern)</li>
                <li>• Mention colors you want</li>
                <li>• Describe the type of icon or symbol</li>
                <li>• Include your industry or business type</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Output Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">AI Generated Logo</h3>
          
          {generatedLogo ? (
            <div className="text-center">
              <div className="aspect-square bg-gray-50 rounded-lg border-2 border-gray-300 flex items-center justify-center p-4 mb-4">
                <img 
                  src={generatedLogo} 
                  alt="AI Generated Logo" 
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={downloadGeneratedLogo}
                  className="bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-medium transition-colors"
                >
                  ✅ Download Logo
                </button>
                <button
                  onClick={() => onEditLogo && onEditLogo(generatedLogo, prompt)}
                  className="bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium transition-colors"
                >
                  ✏️ Open in Editor
                </button>
              </div>
              
              <p className="text-sm text-gray-500 mt-3">
                Generated based on: "{prompt}"
              </p>
            </div>
          ) : (
            <div className="aspect-square bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
              <div className="text-center text-gray-400">
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-lg font-medium">AI is creating your logo...</p>
                    <p className="text-sm mt-2">This may take 30-60 seconds</p>
                  </>
                ) : (
                  <>
                    <div className="text-4xl mb-2">🎨</div>
                    <p className="text-lg font-medium">Your AI-generated logo will appear here</p>
                    <p className="text-sm mt-2">Enter a description and click generate</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Generation Info */}
          {generatedLogo && (
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-800 mb-2">✅ Generation Successful!</h4>
              <p className="text-sm text-green-700">
                Your logo has been generated at {generationSettings.width}x{generationSettings.height} resolution.
                You can download it or open in the advanced editor for further customization.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AILogoGenerator