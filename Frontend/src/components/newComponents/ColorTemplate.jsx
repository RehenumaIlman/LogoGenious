import React, { useState } from 'react'

const ColorTemplate = () => {
  const [selectedColors, setSelectedColors] = useState(['#2563eb', '#059669', '#dc2626'])

  const colorPalettes = [
    {
      name: "Ocean Blue",
      colors: ["#1e40af", "#3b82f6", "#60a5fa", "#93c5fd", "#dbeafe"]
    },
    {
      name: "Forest Green", 
      colors: ["#166534", "#22c55e", "#4ade80", "#86efac", "#dcfce7"]
    },
    {
      name: "Sunset Orange",
      colors: ["#ea580c", "#f97316", "#fb923c", "#fdba74", "#fed7aa"]
    },
    {
      name: "Royal Purple",
      colors: ["#7c3aed", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe"]
    },
    {
      name: "Modern Gray",
      colors: ["#374151", "#6b7280", "#9ca3af", "#d1d5db", "#f3f4f6"]
    },
    {
      name: "Warm Neutrals",
      colors: ["#78350f", "#d97706", "#f59e0b", "#fbbf24", "#fef3c7"]
    }
  ]

  const addColor = (color) => {
    if (selectedColors.length < 5 && !selectedColors.includes(color)) {
      setSelectedColors([...selectedColors, color])
    }
  }

  const removeColor = (colorToRemove) => {
    setSelectedColors(selectedColors.filter(color => color !== colorToRemove))
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Color Templates
        </h2>
        <p className="text-xl text-gray-600">
          Choose from professionally designed color palettes
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Selected Colors */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Color Palette</h3>
          
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 min-h-20 p-4 border-2 border-dashed border-gray-300 rounded-lg">
              {selectedColors.map((color, index) => (
                <div key={index} className="relative group">
                  <div
                    style={{ backgroundColor: color }}
                    className="w-16 h-16 rounded-lg shadow-md"
                  ></div>
                  <button
                    onClick={() => removeColor(color)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                  <div className="text-xs mt-1 text-center text-gray-600">
                    {color}
                  </div>
                </div>
              ))}
              {selectedColors.length === 0 && (
                <div className="text-gray-400 text-sm">
                  Select colors from the palettes below
                </div>
              )}
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                🎨 <strong>Design Tip:</strong> Limit your palette to 3-5 colors for the best results. 
                Use one primary color and complementary accents.
              </p>
            </div>
          </div>
        </div>

        {/* Color Palettes */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Color Palettes</h3>
          
          <div className="grid gap-4">
            {colorPalettes.map((palette, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium text-gray-900">{palette.name}</h4>
                  <button
                    onClick={() => setSelectedColors(palette.colors.slice(0, 3))}
                    className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                  >
                    Apply All
                  </button>
                </div>
                <div className="flex gap-1">
                  {palette.colors.map((color, colorIndex) => (
                    <button
                      key={colorIndex}
                      onClick={() => addColor(color)}
                      style={{ backgroundColor: color }}
                      className="flex-1 h-12 rounded-lg hover:opacity-80 transition-opacity shadow-sm"
                      title={color}
                    ></button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ColorTemplate