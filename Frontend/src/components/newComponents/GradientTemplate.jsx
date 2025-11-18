import React, { useState } from 'react'

const GradientTemplate = () => {
  const [selectedGradient, setSelectedGradient] = useState(null)

  const gradients = [
    {
      name: "Ocean Breeze",
      colors: ["#667eea", "#764ba2"],
      direction: "bg-gradient-to-r"
    },
    {
      name: "Sunset Glow",
      colors: ["#f093fb", "#f5576c"],
      direction: "bg-gradient-to-r"
    },
    {
      name: "Forest Mist",
      colors: ["#4facfe", "#00f2fe"],
      direction: "bg-gradient-to-r"
    },
    {
      name: "Warm Flame",
      colors: ["#fa709a", "#fee140"],
      direction: "bg-gradient-to-r"
    },
    {
      name: "Deep Space",
      colors: ["#434343", "#000000"],
      direction: "bg-gradient-to-r"
    },
    {
      name: "Emerald Dream",
      colors: ["#0ba360", "#3cba92"],
      direction: "bg-gradient-to-r"
    },
    {
      name: "Berry Bliss",
      colors: ["#ff9a9e", "#fecfef"],
      direction: "bg-gradient-to-r"
    },
    {
      name: "Purple Haze",
      colors: ["#a8edea", "#fed6e3"],
      direction: "bg-gradient-to-r"
    }
  ]

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Gradient Templates
        </h2>
        <p className="text-xl text-gray-600">
          Beautiful gradient backgrounds for your logos
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Preview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview</h3>
          
          <div className="aspect-square rounded-lg border-2 border-dashed border-gray-300 overflow-hidden">
            {selectedGradient ? (
              <div
                className={`w-full h-full ${selectedGradient.direction} from-[${selectedGradient.colors[0]}] to-[${selectedGradient.colors[1]}] flex items-center justify-center`}
              >
                <div className="text-white text-2xl font-bold text-center p-8">
                  Your Logo
                  <div className="text-sm font-normal mt-2 opacity-90">
                    {selectedGradient.name}
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                Select a gradient to preview
              </div>
            )}
          </div>

          {selectedGradient && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700">
                ✅ <strong>Selected:</strong> {selectedGradient.name}
              </p>
              <div className="flex gap-2 mt-2">
                {selectedGradient.colors.map((color, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div
                      style={{ backgroundColor: color }}
                      className="w-4 h-4 rounded"
                    ></div>
                    <span className="text-xs text-gray-600">{color}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Gradient Options */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Gradient Collection</h3>
          
          <div className="grid grid-cols-2 gap-4">
            {gradients.map((gradient, index) => (
              <button
                key={index}
                onClick={() => setSelectedGradient(gradient)}
                className={`aspect-square rounded-lg ${gradient.direction} from-[${gradient.colors[0]}] to-[${gradient.colors[1]}] p-4 hover:scale-105 transition-transform shadow-md ${
                  selectedGradient?.name === gradient.name ? 'ring-2 ring-blue-500 ring-offset-2' : ''
                }`}
              >
                <div className="text-white text-sm font-medium text-shadow">
                  {gradient.name}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-700">
              💫 <strong>Pro Tip:</strong> Gradients work best with simple, bold text and icons. 
              Avoid complex designs that might get lost in the background.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GradientTemplate