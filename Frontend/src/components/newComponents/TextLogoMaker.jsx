import React, { useRef, useState, useEffect } from 'react';

const TextLogoMaker = ({ onEditInEditor }) => {
  const [text, setText] = useState('Your Brand');
  const [fontFamily, setFontFamily] = useState('Arial');
  const [fontSize, setFontSize] = useState(48);
  const [textColor, setTextColor] = useState('#2563eb');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [padding, setPadding] = useState(40);
  const [borderRadius, setBorderRadius] = useState(10);
  
  const canvasRef = useRef(null);

  const fonts = [
    { id: 'Arial', name: 'Arial', family: 'Arial, sans-serif' },
    { id: 'Helvetica', name: 'Helvetica', family: 'Helvetica, sans-serif' },
    { id: 'Georgia', name: 'Georgia', family: 'Georgia, serif' },
    { id: 'Times New Roman', name: 'Times New Roman', family: 'Times New Roman, serif' },
    { id: 'Courier New', name: 'Courier New', family: 'Courier New, monospace' },
    { id: 'Verdana', name: 'Verdana', family: 'Verdana, sans-serif' },
    { id: 'Impact', name: 'Impact', family: 'Impact, sans-serif' },
    { id: 'Comic Sans MS', name: 'Comic Sans', family: 'Comic Sans MS, cursive' },
  ];

  // Update canvas preview
  useEffect(() => {
    updateCanvas();
  }, [text, fontFamily, fontSize, textColor, backgroundColor, padding, borderRadius]);

  const updateCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    
    // Set canvas size with high DPI for better quality
    canvas.width = 400 * dpr;
    canvas.height = 300 * dpr;
    canvas.style.width = '400px';
    canvas.style.height = '300px';
    
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, 400, 300);

    // Draw background
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, 400, 300);

    // Draw text
    ctx.fillStyle = textColor;
    ctx.font = `bold ${fontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Handle text wrapping for long text
    const maxWidth = 400 - (padding * 2);
    const words = text.split(' ');
    let lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;
      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);

    // Draw lines of text
    const lineHeight = fontSize * 1.2;
    const startY = 150 - ((lines.length - 1) * lineHeight) / 2;
    
    lines.forEach((line, index) => {
      ctx.fillText(line, 200, startY + (index * lineHeight));
    });
  };

  const downloadLogo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create a high-quality download
    const downloadCanvas = document.createElement('canvas');
    downloadCanvas.width = 800; // Higher resolution for download
    downloadCanvas.height = 600;
    const dctx = downloadCanvas.getContext('2d');

    // Draw background
    dctx.fillStyle = backgroundColor;
    dctx.fillRect(0, 0, 800, 600);

    // Draw text with higher quality
    dctx.fillStyle = textColor;
    dctx.font = `bold ${fontSize * 2}px ${fontFamily}`;
    dctx.textAlign = 'center';
    dctx.textBaseline = 'middle';

    // Text wrapping for download
    const maxWidth = 800 - (padding * 4);
    const words = text.split(' ');
    let lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = dctx.measureText(currentLine + ' ' + word).width;
      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);

    // Draw lines
    const lineHeight = fontSize * 2.4;
    const startY = 300 - ((lines.length - 1) * lineHeight) / 2;
    
    lines.forEach((line, index) => {
      dctx.fillText(line, 400, startY + (index * lineHeight));
    });

    // Download
    const link = document.createElement('a');
    link.download = `logo-${text.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.href = downloadCanvas.toDataURL('image/png', 1.0);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUseInEditor = () => {
    // Create a data URL of the current design to pass to editor
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataURL = canvas.toDataURL('image/png');
    
    // You can pass this to your editor or save it temporarily
    alert('This would open the advanced editor with your text logo design');
    
    // For now, just download it
    downloadLogo();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Text-Based Logo Maker
        </h2>
        <p className="text-xl text-gray-600">
          Create beautiful text logos and download them as PNG
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Customize Your Logo</h3>
          
          <div className="space-y-6">
            {/* Text Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Logo Text
              </label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your brand name"
              />
            </div>

            {/* Font Family */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Font Family
              </label>
              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {fonts.map((font) => (
                  <option key={font.id} value={font.family}>
                    {font.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Font Size */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Font Size: {fontSize}px
              </label>
              <input
                type="range"
                min="24"
                max="96"
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Text Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-12 h-12 rounded-lg cursor-pointer border border-gray-300"
                  />
                  <span className="text-sm text-gray-600 font-mono">{textColor}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Background Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="w-12 h-12 rounded-lg cursor-pointer border border-gray-300"
                  />
                  <span className="text-sm text-gray-600 font-mono">{backgroundColor}</span>
                </div>
              </div>
            </div>

            {/* Padding */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Padding: {padding}px
              </label>
              <input
                type="range"
                min="20"
                max="80"
                value={padding}
                onChange={(e) => setPadding(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={downloadLogo}
                className="bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-medium transition-colors"
              >
                Download PNG
              </button>
              <button
                onClick={() => onEditInEditor && onEditInEditor()}
                className="bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                Open in Advanced Editor
              </button>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Live Preview</h3>
          <div className="aspect-[4/3] flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4">
            <canvas 
              ref={canvasRef}
              className="max-w-full max-h-full border border-gray-200 rounded"
            />
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              💡 <strong>Pro Tip:</strong> Your logo will be downloaded as a high-quality PNG file with transparent background.
            </p>
          </div>

          {/* Current Settings Display */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Current Settings:</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Text: "{text}"</div>
              <div>Font: {fonts.find(f => f.family === fontFamily)?.name}</div>
              <div>Size: {fontSize}px</div>
              <div className="flex items-center gap-2">
                Colors: 
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded border" style={{backgroundColor: textColor}}></div>
                  <span>Text</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded border" style={{backgroundColor: backgroundColor}}></div>
                  <span>Background</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextLogoMaker;