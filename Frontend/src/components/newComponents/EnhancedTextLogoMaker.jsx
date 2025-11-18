// src/components/new/EnhancedTextLogoMaker.jsx
import React, { useRef } from 'react';

const EnhancedTextLogoMaker = () => {
  const canvasRef = useRef(null);
  
  const downloadLogo = () => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = 'logo.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Control panel */}
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Logo Text
          </label>
          <input
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Enter brand name"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Font Style
          </label>
          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
            <option value="sans">Sans-serif (Modern)</option>
            <option value="serif">Serif (Classic)</option>
            <option value="mono">Monospace (Tech)</option>
          </select>
        </div>
        
        <button
          onClick={downloadLogo}
          className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700"
        >
          Download as PNG
        </button>
      </div>
      
      {/* Real-time preview */}
      <div className="bg-white p-8 rounded-lg border-2 border-dashed border-gray-300">
        <canvas
          ref={canvasRef}
          width={400}
          height={300}
          className="w-full h-auto border border-gray-200 rounded"
        />
        <p className="text-sm text-gray-500 mt-4 text-center">
          Real-time preview - supports transparent background
        </p>
      </div>
    </div>
  );
};
export default EnhancedTextLogoMaker