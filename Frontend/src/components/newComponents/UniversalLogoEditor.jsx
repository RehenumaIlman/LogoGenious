import React, { useRef, useState, useEffect } from 'react';

const UniversalLogoEditor = ({ 
  initialImage = null, 
  initialType = 'blank',
  onBack = () => {},
  templateData = null 
}) => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [fabricLoaded, setFabricLoaded] = useState(false);
  const [activeTool, setActiveTool] = useState('select');
  const [logoData, setLogoData] = useState({
    text: 'Your Brand',
    fontSize: 48,
    fontFamily: 'Arial',
    textColor: '#000000',
    backgroundColor: '#ffffff',
  });
  
  const [selectedColors, setSelectedColors] = useState(['#2563eb', '#059669', '#dc2626']);
  const [selectedGradient, setSelectedGradient] = useState(null);
  const [currentImage, setCurrentImage] = useState(initialImage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fonts = [
    'Arial', 'Helvetica', 'Times New Roman', 'Courier New', 
    'Verdana', 'Georgia', 'Palatino', 'Garamond', 'Comic Sans MS',
    'Impact', 'Lucida Sans Unicode', 'Tahoma', 'Trebuchet MS'
  ];

  const colorPalettes = [
    { name: "Ocean Blue", colors: ["#1e40af", "#3b82f6", "#60a5fa", "#93c5fd", "#dbeafe"] },
    { name: "Forest Green", colors: ["#166534", "#22c55e", "#4ade80", "#86efac", "#dcfce7"] },
    { name: "Sunset Orange", colors: ["#ea580c", "#f97316", "#fb923c", "#fdba74", "#fed7aa"] },
    { name: "Royal Purple", colors: ["#7c3aed", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe"] }
  ];

  const gradients = [
    { name: "Ocean Breeze", colors: ["#667eea", "#764ba2"], direction: "to right" },
    { name: "Sunset Glow", colors: ["#f093fb", "#f5576c"], direction: "to right" },
    { name: "Forest Mist", colors: ["#4facfe", "#00f2fe"], direction: "to right" },
    { name: "Warm Flame", colors: ["#fa709a", "#fee140"], direction: "to right" }
  ];

  // Load Fabric.js dynamically
  useEffect(() => {
    const loadFabric = async () => {
      try {
        // Check if fabric is already loaded
        if (window.fabric) {
          setFabricLoaded(true);
          return;
        }

        // Dynamically import fabric
        const fabricModule = await import('fabric');
        window.fabric = fabricModule;
        setFabricLoaded(true);
        console.log('✅ Fabric.js loaded successfully');
      } catch (error) {
        console.error('❌ Failed to load Fabric.js:', error);
        setError('Failed to load editor. Please refresh the page.');
      }
    };

    loadFabric();
  }, []);

  // Initialize canvas only when fabric is loaded
  useEffect(() => {
    if (!fabricLoaded || !canvasRef.current) return;

    try {
      const fabricCanvas = new window.fabric.Canvas(canvasRef.current, {
        width: 500,
        height: 500,
        backgroundColor: '#ffffff'
      });

      setCanvas(fabricCanvas);

      // Load initial content
      loadInitialContent(fabricCanvas);

      return () => {
        try {
          fabricCanvas.dispose();
        } catch (e) {
          console.log('Canvas cleanup:', e);
        }
      };
    } catch (error) {
      console.error('❌ Canvas initialization error:', error);
      setError(`Failed to initialize canvas: ${error.message}`);
    }
  }, [fabricLoaded]);

  // Load content based on type
  const loadInitialContent = async (fabricCanvas) => {
    try {
      setLoading(true);
      setError('');

      switch (initialType) {
        case 'template':
          if (templateData?.image_path) {
            await loadTemplateImage(fabricCanvas, templateData.image_path);
          }
          break;
        case 'generated':
          if (currentImage) {
            await loadImageFromDataURL(fabricCanvas, currentImage);
          }
          break;
        case 'text':
          addTextElement(fabricCanvas);
          break;
        default:
          // Blank canvas
          fabricCanvas.backgroundColor = '#ffffff';
          fabricCanvas.renderAll();
          break;
      }
    } catch (error) {
      console.error('Error loading initial content:', error);
      setError(`Failed to load content: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Load template image with better error handling
  const loadTemplateImage = async (fabricCanvas, imagePath) => {
    try {
      console.log('🔄 Loading template image:', imagePath);
      
      const imageUrl = `http://localhost:8000${imagePath}`;
      console.log('🖼️ Full image URL:', imageUrl);

      // Test if image is accessible
      const testResponse = await fetch(imageUrl, { mode: 'cors' });
      if (!testResponse.ok) {
        throw new Error(`Image not accessible: ${testResponse.status}`);
      }

      return new Promise((resolve, reject) => {
        window.fabric.Image.fromURL(
          imageUrl,
          (img) => {
            if (!img) {
              reject(new Error('Failed to create image object'));
              return;
            }

            console.log('✅ Image loaded, dimensions:', img.width, 'x', img.height);

            // Clear canvas first
            fabricCanvas.clear();
            fabricCanvas.backgroundColor = '#ffffff';

            // Calculate scale to fit canvas
            const maxWidth = 450;
            const maxHeight = 450;
            const scaleX = maxWidth / img.width;
            const scaleY = maxHeight / img.height;
            const scale = Math.min(scaleX, scaleY);

            img.set({
              left: fabricCanvas.width / 2,
              top: fabricCanvas.height / 2,
              originX: 'center',
              originY: 'center',
              scaleX: scale,
              scaleY: scale,
              selectable: true,
              hasControls: true,
              cornerStyle: 'circle',
              cornerColor: '#3498db',
              cornerSize: 12
            });

            fabricCanvas.add(img);
            fabricCanvas.renderAll();
            resolve(img);
          },
          {
            crossOrigin: 'anonymous',
            error: (err) => {
              console.error('❌ Fabric image loading error:', err);
              reject(new Error(`Image loading failed: ${err.message}`));
            }
          }
        );
      });

    } catch (error) {
      console.error('❌ Template loading error:', error);
      setError(`Failed to load template: ${error.message}`);
      throw error;
    }
  };

  // Load image from data URL (for AI generated logos)
  const loadImageFromDataURL = (fabricCanvas, dataURL) => {
    return new Promise((resolve, reject) => {
      window.fabric.Image.fromURL(
        dataURL,
        (img) => {
          if (!img) {
            reject(new Error('Failed to create image from data URL'));
            return;
          }

          fabricCanvas.clear();
          fabricCanvas.backgroundColor = '#ffffff';

          const maxWidth = 450;
          const maxHeight = 450;
          const scaleX = maxWidth / img.width;
          const scaleY = maxHeight / img.height;
          const scale = Math.min(scaleX, scaleY);

          img.set({
            left: fabricCanvas.width / 2,
            top: fabricCanvas.height / 2,
            originX: 'center',
            originY: 'center',
            scaleX: scale,
            scaleY: scale,
            selectable: true,
            hasControls: true
          });

          fabricCanvas.add(img);
          fabricCanvas.renderAll();
          resolve(img);
        },
        { crossOrigin: 'anonymous' }
      );
    });
  };

  // Add text element
  const addTextElement = () => {
    if (!canvas || !window.fabric) return;

    const text = new window.fabric.Textbox(logoData.text || 'Your Brand', {
      left: canvas.width / 2,
      top: canvas.height / 2,
      width: 200,
      fontFamily: logoData.fontFamily,
      fontSize: logoData.fontSize,
      fill: logoData.textColor,
      backgroundColor: 'transparent',
      selectable: true,
      hasControls: true,
      editable: true,
      originX: 'center',
      originY: 'center'
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
  };

  // Update selected text
  const updateSelectedText = () => {
    if (!canvas) return;
    
    const activeObject = canvas.getActiveObject();
    if (activeObject && activeObject.type === 'textbox') {
      activeObject.set({
        text: logoData.text,
        fontFamily: logoData.fontFamily,
        fontSize: logoData.fontSize,
        fill: logoData.textColor
      });
      canvas.renderAll();
    }
  };

  // Apply color to selection
  const applyColorToSelection = (color) => {
    if (!canvas) return;
    
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      activeObject.set('fill', color);
      canvas.renderAll();
    }
  };

  // Apply background color
  const applyBackgroundColor = (color) => {
    if (!canvas) return;
    canvas.backgroundColor = color;
    canvas.renderAll();
    setLogoData(prev => ({ ...prev, backgroundColor: color }));
  };

  // Download logo
  const downloadLogo = () => {
    if (!canvas) return;

    try {
      const dataURL = canvas.toDataURL({
        format: 'png',
        quality: 1,
        multiplier: 2
      });
      
      const link = document.createElement('a');
      link.download = `logo-${Date.now()}.png`;
      link.href = dataURL;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download error:', error);
      setError('Failed to download logo. Please try again.');
    }
  };

  // Delete selected object
  const deleteSelected = () => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      canvas.remove(activeObject);
      canvas.renderAll();
    }
  };

  // Bring to front
  const bringToFront = () => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      activeObject.bringToFront();
      canvas.renderAll();
    }
  };

  // Send to back
  const sendToBack = () => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      activeObject.sendToBack();
      canvas.renderAll();
    }
  };

  // Reload template
  const reloadTemplate = () => {
    if (!canvas || !templateData) return;
    
    setLoading(true);
    setError('');
    
    setTimeout(() => {
      loadTemplateImage(canvas, templateData.image_path)
        .finally(() => setLoading(false));
    }, 100);
  };

  // Show loading state while fabric is loading
  if (!fabricLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Universal Logo Editor</h1>
            <p className="text-gray-600">
              {initialType === 'template' && 'Editing Template'}
              {initialType === 'generated' && 'Editing AI Generated Logo'}
              {initialType === 'text' && 'Creating Text Logo'}
              {initialType === 'blank' && 'Create New Logo'}
            </p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={downloadLogo}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium"
            >
              Download PNG
            </button>
            <button
              onClick={onBack}
              className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 font-medium"
            >
              Back
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex justify-between items-center">
              <p className="text-red-700">{error}</p>
              {initialType === 'template' && (
                <button
                  onClick={reloadTemplate}
                  className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Panel - Design Tools */}
        <div className="lg:col-span-1 space-y-6">
          {/* Text Tools */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Text Tools</h3>
            <div className="space-y-3">
              <input
                type="text"
                value={logoData.text}
                onChange={(e) => setLogoData(prev => ({ ...prev, text: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Enter text"
              />
              
              <select
                value={logoData.fontFamily}
                onChange={(e) => setLogoData(prev => ({ ...prev, fontFamily: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {fonts.map(font => (
                  <option key={font} value={font}>{font}</option>
                ))}
              </select>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Size: {logoData.fontSize}px</label>
                <input
                  type="range"
                  min="12"
                  max="120"
                  value={logoData.fontSize}
                  onChange={(e) => setLogoData(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Text Color</label>
                <input
                  type="color"
                  value={logoData.textColor}
                  onChange={(e) => setLogoData(prev => ({ ...prev, textColor: e.target.value }))}
                  className="w-full h-10 rounded-lg border border-gray-300"
                />
              </div>

              <button
                onClick={addTextElement}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium"
              >
                Add Text
              </button>
              <button
                onClick={updateSelectedText}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-medium"
              >
                Update Selected Text
              </button>
            </div>
          </div>

          {/* Color Palettes */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Color Palettes</h3>
            <div className="space-y-3">
              {colorPalettes.map((palette, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">{palette.name}</span>
                  </div>
                  <div className="flex gap-1">
                    {palette.colors.map((color, colorIndex) => (
                      <button
                        key={colorIndex}
                        onClick={() => applyColorToSelection(color)}
                        style={{ backgroundColor: color }}
                        className="flex-1 h-6 rounded hover:opacity-80 transition-opacity"
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center Panel - Canvas */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-900">Design Canvas</h3>
              <div className="flex gap-2">
                <button
                  onClick={deleteSelected}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                >
                  Delete Selected
                </button>
                <button
                  onClick={bringToFront}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                >
                  Bring Forward
                </button>
                <button
                  onClick={sendToBack}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                >
                  Send Backward
                </button>
              </div>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center min-h-[500px] relative">
              {loading ? (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading content...</p>
                </div>
              ) : (
                <>
                  <canvas 
                    ref={canvasRef} 
                    className="max-w-full max-h-full bg-white"
                  />
                  {initialType === 'template' && !loading && !error && (
                    <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1 rounded text-sm">
                      Template Loaded
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Background Color</label>
                <input
                  type="color"
                  value={logoData.backgroundColor}
                  onChange={(e) => applyBackgroundColor(e.target.value)}
                  className="w-full h-10 rounded-lg border border-gray-300"
                />
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-600">
                  💡 <strong>Tip:</strong> Click on objects to select and edit them. 
                  Drag corners to resize. Use the tools above to manage layers.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Properties & Export */}
        <div className="lg:col-span-1 space-y-6">
          {/* Current Selection */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Selection Properties</h3>
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  {canvas?.getActiveObject() 
                    ? `Selected: ${canvas.getActiveObject().type}` 
                    : 'No selection - click on an object'}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                {['#000000', '#ffffff', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#64748b'].map(color => (
                  <button
                    key={color}
                    onClick={() => applyColorToSelection(color)}
                    style={{ backgroundColor: color }}
                    className="h-8 rounded border border-gray-300 hover:opacity-80 transition-opacity"
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Export Options */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Export</h3>
            <div className="space-y-3">
              <button
                onClick={downloadLogo}
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-medium"
              >
                Download High-Quality PNG
              </button>
              
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  📦 <strong>Export Features:</strong><br/>
                  • Transparent background<br/>
                  • High resolution (2x multiplier)<br/>
                  • PNG format with lossless quality
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniversalLogoEditor;