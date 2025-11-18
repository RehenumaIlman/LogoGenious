// import React, { useRef, useState, useEffect } from 'react'
// import * as fabric from "fabric"

// const LogoEditor = ({ template, onBack }) => {
//   const canvasRef = useRef(null)
//   const [canvas, setCanvas] = useState(null)
//   const [logoData, setLogoData] = useState({
//     text: 'Your Brand',
//     fontSize: 48,
//     fontFamily: 'Arial',
//     textColor: '#000000',
//     backgroundColor: '#ffffff'
//   })
//   const [imageLoaded, setImageLoaded] = useState(false)
//   const [loadingStatus, setLoadingStatus] = useState('')

//   // Font options
//   const fonts = [
//     'Arial', 'Helvetica', 'Times New Roman', 'Courier New', 
//     'Verdana', 'Georgia', 'Palatino', 'Garamond', 'Comic Sans MS',
//     'Impact', 'Lucida Sans Unicode', 'Tahoma', 'Trebuchet MS'
//   ]

//   // Initialize Fabric.js canvas
//   useEffect(() => {
//     if (!canvasRef.current) return

//     const fabricCanvas = new fabric.Canvas(canvasRef.current, {
//       width: 400,
//       height: 400,
//       backgroundColor: '#ffffff'
//     })
    
//     setCanvas(fabricCanvas)

//     return () => {
//       fabricCanvas.dispose()
//     }
//   }, [])

//   // Load template image - SIMPLIFIED AND FIXED
//   useEffect(() => {
//     if (!canvas || !template) return

//     console.log('🔄 Loading template:', template)
    
//     // Clear canvas
//     canvas.clear()
//     canvas.backgroundColor = logoData.backgroundColor
//     setImageLoaded(false)
//     setLoadingStatus('Loading template...')

//     // Construct image URL - Use the full path from template
//     const imageUrl = `http://localhost:8000${template.image_path}`
//     console.log('🖼️ Full Image URL:', imageUrl)

//     // Use fetch + blob method for reliable loading
//     setLoadingStatus('Downloading image...')
    
//     fetch(imageUrl, { 
//       mode: 'cors',
//       cache: 'no-cache'
//     })
//       .then(response => {
//         if (!response.ok) {
//           throw new Error(`HTTP ${response.status}: ${response.statusText}`)
//         }
//         return response.blob()
//       })
//       .then(blob => {
//         const blobUrl = URL.createObjectURL(blob)
//         console.log('✅ Created blob URL from fetch')
        
//         setLoadingStatus('Processing image...')
        
//         // Load the blob URL with Fabric.js
//         fabric.Image.fromURL(blobUrl, (img) => {
//           if (!img) {
//             throw new Error('Fabric.js failed to create image from blob')
//           }

//           console.log('✅ Fabric.js image created, original dimensions:', img.width, 'x', img.height)
          
//           // Scale image to fit canvas while maintaining aspect ratio
//           const maxWidth = 350
//           const maxHeight = 350
//           const scaleX = maxWidth / img.width
//           const scaleY = maxHeight / img.height
//           const scale = Math.min(scaleX, scaleY)
          
//           img.set({
//             left: canvas.width / 2,
//             top: canvas.height / 2,
//             originX: 'center',
//             originY: 'center',
//             scaleX: scale,
//             scaleY: scale,
//             selectable: true,
//             hasControls: true,
//             hasBorders: true,
//             cornerSize: 8
//           })
          
//           canvas.add(img)
//           canvas.renderAll()
//           setImageLoaded(true)
//           setLoadingStatus('')
          
//           // Auto-select the image for editing
//           canvas.setActiveObject(img)
//           console.log('🎉 Template loaded successfully!')
          
//           // Clean up blob URL
//           URL.revokeObjectURL(blobUrl)
          
//         }, {
//           crossOrigin: 'anonymous'
//         })
//       })
//       .catch(error => {
//         console.error('❌ Failed to load image:', error)
//         setLoadingStatus(`Failed to load: ${error.message}`)
        
//         // Show error on canvas
//         showErrorOnCanvas(`
//           Failed to load template image
//           Error: ${error.message}
//           URL: ${imageUrl}
//         `)
//       })

//   }, [canvas, template, logoData.backgroundColor])

//   const showErrorOnCanvas = (message) => {
//     if (!canvas) return
    
//     canvas.clear()
//     canvas.backgroundColor = '#fef2f2'
    
//     const errorText = new fabric.Text(message, {
//       left: canvas.width / 2,
//       top: canvas.height / 2,
//       originX: 'center',
//       originY: 'center',
//       fontSize: 14,
//       fill: '#dc2626',
//       textAlign: 'center',
//       lineHeight: 1.4,
//       fontFamily: 'Arial'
//     })
    
//     canvas.add(errorText)
//     canvas.renderAll()
//   }

//   // Test image loading
//   const testImageLoad = async () => {
//     if (!template) return
    
//     const imageUrl = `http://localhost:8000${template.image_path}`
//     console.log('🧪 Testing image load:', imageUrl)
    
//     try {
//       const response = await fetch(imageUrl)
//       if (response.ok) {
//         console.log('✅ Test: Image loads via fetch')
//         const blob = await response.blob()
//         console.log('✅ Blob created, size:', blob.size)
//       } else {
//         console.log('❌ Test: Fetch failed with status:', response.status)
//       }
//     } catch (error) {
//       console.log('❌ Test: Fetch error:', error)
//     }
//   }

//   // Debug backend images
//   const debugBackendImages = async () => {
//     try {
//       const response = await fetch('http://localhost:8000/debug/images')
//       const data = await response.json()
//       console.log('🔍 Backend images debug:', data)
//     } catch (error) {
//       console.error('❌ Debug request failed:', error)
//     }
//   }

//   // Add text to canvas
//   const addText = () => {
//     if (!canvas) return

//     const text = new fabric.Text(logoData.text, {
//       left: 100,
//       top: 100,
//       fontFamily: logoData.fontFamily,
//       fontSize: logoData.fontSize,
//       fill: logoData.textColor,
//       selectable: true,
//       hasControls: true,
//       hasBorders: true,
//       cornerSize: 8
//     })

//     canvas.add(text)
//     canvas.setActiveObject(text)
//     canvas.renderAll()
//   }

//   // Update selected object properties
//   const updateSelectedObject = (property, value) => {
//     if (!canvas) return
    
//     const activeObject = canvas.getActiveObject()
//     if (activeObject) {
//       activeObject.set(property, value)
//       canvas.renderAll()
//     }
//   }

//   // Change background color
//   const changeBackground = (color) => {
//     if (!canvas) return
//     canvas.backgroundColor = color
//     canvas.renderAll()
//     setLogoData(prev => ({ ...prev, backgroundColor: color }))
//   }

//   // Download logo
//   const downloadLogo = () => {
//     if (!canvas) return

//     try {
//       const dataURL = canvas.toDataURL({
//         format: 'png',
//         quality: 1
//       })
      
//       const link = document.createElement('a')
//       link.download = 'custom-logo.png'
//       link.href = dataURL
//       document.body.appendChild(link)
//       link.click()
//       document.body.removeChild(link)
//     } catch (error) {
//       console.error('Download error:', error)
//       alert('Failed to download logo. Please try again.')
//     }
//   }

//   // Remove selected object
//   const removeSelected = () => {
//     if (!canvas) return
//     const activeObject = canvas.getActiveObject()
//     if (activeObject) {
//       canvas.remove(activeObject)
//       canvas.renderAll()
//     }
//   }

//   // Reset canvas and reload template
//   const reloadTemplate = () => {
//     if (!canvas || !template) return
    
//     // Simply trigger the useEffect again by updating state
//     setImageLoaded(false)
//     setLoadingStatus('Reloading...')
    
//     // Force re-render of the image loading
//     setTimeout(() => {
//       const imageUrl = `http://localhost:8000${template.image_path}`
//       console.log('🔄 Reloading template:', imageUrl)
      
//       fetch(imageUrl)
//         .then(response => response.blob())
//         .then(blob => {
//           const blobUrl = URL.createObjectURL(blob)
//           fabric.Image.fromURL(blobUrl, (img) => {
//             if (!img) return
            
//             canvas.clear()
//             canvas.backgroundColor = logoData.backgroundColor
            
//             const maxWidth = 350
//             const maxHeight = 350
//             const scaleX = maxWidth / img.width
//             const scaleY = maxHeight / img.height
//             const scale = Math.min(scaleX, scaleY)
            
//             img.set({
//               left: canvas.width / 2,
//               top: canvas.height / 2,
//               originX: 'center',
//               originY: 'center',
//               scaleX: scale,
//               scaleY: scale,
//               selectable: true,
//               hasControls: true
//             })
            
//             canvas.add(img)
//             canvas.renderAll()
//             setImageLoaded(true)
//             setLoadingStatus('')
//           })
//         })
//         .catch(error => {
//           console.error('Reload failed:', error)
//           setLoadingStatus(`Reload failed: ${error.message}`)
//         })
//     }, 100)
//   }

//   return (
//     <div className="max-w-7xl mx-auto">
//       {/* Header */}
//       <div className="flex items-center justify-between mb-8">
//         <div>
//           <h2 className="text-3xl font-bold text-gray-900">Advanced Logo Editor</h2>
//           <p className="text-gray-600">
//             {template ? `Editing: ${template.text.substring(0, 50)}...` : 'No template selected'}
//           </p>
//           {loadingStatus && (
//             <p className="text-sm text-blue-600 mt-1 flex items-center">
//               <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></span>
//               {loadingStatus}
//             </p>
//           )}
//         </div>
//         <div className="flex gap-4">
//           <button
//             onClick={reloadTemplate}
//             className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
//             disabled={!template}
//           >
//             Reload Template
//           </button>
//           <button
//             onClick={onBack}
//             className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
//           >
//             ← Back to Search
//           </button>
//         </div>
//       </div>

//       {/* Debug Tools */}
//       {template && (
//         <div className="mb-6 p-4 bg-gray-100 rounded-lg">
//           <div className="flex gap-4 items-center flex-wrap">
//             <span className="font-medium">Debug Tools:</span>
//             <button
//               onClick={testImageLoad}
//               className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
//             >
//               Test Image Load
//             </button>
//             <button
//               onClick={debugBackendImages}
//               className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
//             >
//               Check Backend Images
//             </button>
//             <span className={`text-sm font-medium ${imageLoaded ? 'text-green-600' : 'text-yellow-600'}`}>
//               Status: {imageLoaded ? '✅ Loaded' : '🔄 Loading...'}
//             </span>
//           </div>
//           {template && (
//             <div className="mt-2 text-xs text-gray-600 space-y-1">
//               <div>Image URL: <code className="bg-gray-200 px-1 rounded">http://localhost:8000{template.image_path}</code></div>
//               <div>Similarity: {Math.round(template.similarity * 100)}% match</div>
//               <div>Template text: {template.text.substring(0, 100)}...</div>
//             </div>
//           )}
//         </div>
//       )}

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//         {/* Left Panel - Text Controls */}
//         <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//           <h3 className="text-lg font-semibold text-gray-900 mb-6">Add & Edit Text</h3>
          
//           <div className="space-y-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Text Content
//               </label>
//               <input
//                 type="text"
//                 value={logoData.text}
//                 onChange={(e) => setLogoData(prev => ({ ...prev, text: e.target.value }))}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                 placeholder="Enter your text"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Font Family
//               </label>
//               <select
//                 value={logoData.fontFamily}
//                 onChange={(e) => setLogoData(prev => ({ ...prev, fontFamily: e.target.value }))}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               >
//                 {fonts.map(font => (
//                   <option key={font} value={font}>{font}</option>
//                 ))}
//               </select>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Font Size: {logoData.fontSize}px
//               </label>
//               <input
//                 type="range"
//                 min="12"
//                 max="72"
//                 value={logoData.fontSize}
//                 onChange={(e) => setLogoData(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
//                 className="w-full"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Text Color
//               </label>
//               <div className="flex items-center gap-3">
//                 <input
//                   type="color"
//                   value={logoData.textColor}
//                   onChange={(e) => setLogoData(prev => ({ ...prev, textColor: e.target.value }))}
//                   className="w-12 h-12 rounded-lg cursor-pointer border border-gray-300"
//                 />
//                 <span className="text-sm text-gray-600 font-mono">{logoData.textColor}</span>
//               </div>
//             </div>

//             <button
//               onClick={addText}
//               disabled={!imageLoaded}
//               className={`w-full py-2 rounded-lg font-medium ${
//                 imageLoaded 
//                   ? 'bg-blue-600 text-white hover:bg-blue-700' 
//                   : 'bg-gray-400 text-gray-200 cursor-not-allowed'
//               }`}
//             >
//               {imageLoaded ? 'Add Text to Canvas' : 'Wait for template to load'}
//             </button>
//           </div>
//         </div>

//         {/* Middle Panel - Canvas Preview */}
//         <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//           <h3 className="text-lg font-semibold text-gray-900 mb-6">Design Canvas</h3>
          
//           {template && (
//             <div className="mb-4 p-3 bg-blue-50 rounded-lg">
//               <p className="text-sm text-blue-700">
//                 <strong>Template Preview:</strong> {template.text.substring(0, 80)}...
//               </p>
//             </div>
//           )}

//           <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50 relative min-h-[400px] flex items-center justify-center">
//             <canvas 
//               ref={canvasRef} 
//               className="border border-gray-200 rounded bg-white max-w-full max-h-full"
//             />
//             {!imageLoaded && template && (
//               <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90 rounded-lg">
//                 <div className="text-center">
//                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
//                   <p className="text-gray-700 font-medium">Loading template...</p>
//                   <p className="text-sm text-gray-500 mt-1">{loadingStatus}</p>
//                   <button 
//                     onClick={reloadTemplate}
//                     className="mt-3 px-4 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
//                   >
//                     Retry Loading
//                   </button>
//                 </div>
//               </div>
//             )}
//             {!template && (
//               <div className="text-center text-gray-400">
//                 <div className="text-4xl mb-2">🎨</div>
//                 <p>Select a template from AI Search to start editing</p>
//               </div>
//             )}
//           </div>

//           <div className="mt-4 grid grid-cols-2 gap-2">
//             <button
//               onClick={removeSelected}
//               disabled={!imageLoaded}
//               className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 disabled:opacity-50 text-sm"
//             >
//               Delete Selected
//             </button>
//             <button
//               onClick={() => canvas?.discardActiveObject().renderAll()}
//               disabled={!imageLoaded}
//               className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 text-sm"
//             >
//               Deselect All
//             </button>
//           </div>
//         </div>

//         {/* Right Panel - Design Tools */}
//         <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//           <h3 className="text-lg font-semibold text-gray-900 mb-6">Design Tools</h3>
          
//           <div className="space-y-6">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Background Color
//               </label>
//               <div className="flex items-center gap-3">
//                 <input
//                   type="color"
//                   value={logoData.backgroundColor}
//                   onChange={(e) => changeBackground(e.target.value)}
//                   className="w-12 h-12 rounded-lg cursor-pointer border border-gray-300"
//                 />
//                 <span className="text-sm text-gray-600 font-mono">{logoData.backgroundColor}</span>
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Selected Object Color
//               </label>
//               <div className="grid grid-cols-3 gap-2">
//                 {['#ff0000', '#0000ff', '#00ff00', '#000000', '#ffffff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500'].map(color => (
//                   <button
//                     key={color}
//                     onClick={() => updateSelectedObject('fill', color)}
//                     className="h-10 rounded-lg border border-gray-300 hover:opacity-80 transition-opacity"
//                     style={{ backgroundColor: color }}
//                     title={color}
//                   />
//                 ))}
//               </div>
//             </div>

//             <button
//               onClick={downloadLogo}
//               disabled={!imageLoaded}
//               className={`w-full py-3 rounded-lg font-medium ${
//                 imageLoaded 
//                   ? 'bg-green-600 text-white hover:bg-green-700' 
//                   : 'bg-gray-400 text-gray-200 cursor-not-allowed'
//               }`}
//             >
//               {imageLoaded ? 'Download Custom Logo' : 'Template Loading...'}
//             </button>

//             <div className="p-4 bg-green-50 rounded-lg">
//               <h4 className="font-medium text-green-800 mb-2">💡 Editing Tips:</h4>
//               <ul className="text-sm text-green-700 space-y-1">
//                 <li>• Click on objects to select and edit them</li>
//                 <li>• Drag corners to resize</li>
//                 <li>• Use mouse wheel to zoom in/out</li>
//                 <li>• Add text for custom branding</li>
//               </ul>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default LogoEditor
// Frontend/src/components/new/LogoEditor.jsx
import React, { useRef, useState, useEffect } from 'react'
import { fabric } from "fabric";

const LogoEditor = ({ template, onBack }) => {
  const canvasRef = useRef(null)
  const [canvas, setCanvas] = useState(null)
  const [logoData, setLogoData] = useState({
    text: 'Your Brand',
    fontSize: 48,
    fontFamily: 'Arial',
    textColor: '#000000',
    backgroundColor: '#ffffff'
  })
  const [imageLoaded, setImageLoaded] = useState(false)
  const [loadingStatus, setLoadingStatus] = useState('')

  const fonts = [
    'Arial', 'Helvetica', 'Times New Roman', 'Courier New',
    'Verdana', 'Georgia', 'Palatino', 'Garamond', 'Comic Sans MS',
    'Impact', 'Lucida Sans Unicode', 'Tahoma', 'Trebuchet MS'
  ]

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasRef.current) return
    const c = new fabric.Canvas(canvasRef.current, {
      width: 500,
      height: 500,
      backgroundColor: '#ffffff',
      preserveObjectStacking: true
    })
    setCanvas(c)

    // enable retina scaling for crispness
    c.setZoom(1)

    return () => {
      try {
        c.dispose()
      } catch (e) {
        // ignore
      }
    }
  }, [])

  // Helper to render friendly error on canvas
  const showErrorOnCanvas = (message) => {
    if (!canvas) return
    canvas.clear()
    canvas.backgroundColor = '#fff5f5'
    const errorText = new fabric.Textbox(message, {
      left: canvas.width / 2,
      top: canvas.height / 2,
      originX: 'center',
      originY: 'center',
      fontSize: 14,
      fill: '#b91c1c',
      textAlign: 'center',
      width: Math.min(420, canvas.width - 40)
    })
    canvas.add(errorText)
    canvas.renderAll()
  }

  // Robust image loader using fetch -> Image -> fabric.Image
useEffect(() => {
  if (!canvas || !template) return;

  console.log("🔄 Loading template:", template);
  canvas.clear();
  canvas.backgroundColor = logoData.backgroundColor;
  setImageLoaded(false);
  setLoadingStatus("Loading template...");

  const fullImageUrl = `http://localhost:8000${template.image_path}`;
  console.log("🖼️ Full Image URL:", fullImageUrl);

  fabric.Image.fromURL(
    fullImageUrl,
    (img) => {
      if (!img) {
        showErrorOnCanvas("Failed to load image with Fabric");
        return;
      }

      // Fit image exactly to canvas
      img.set({
        selectable: false,
        evented: false,
        scaleX: canvas.width / img.width,
        scaleY: canvas.height / img.height,
      });

      canvas.setBackgroundImage(img);
      canvas.renderAll();

      setImageLoaded(true);
      setLoadingStatus("");
      console.log("🎉 Image loaded using Fabric 5 safe mode");
    },
    { crossOrigin: "anonymous" }
  );
}, [canvas, template]);


  // Debug utilities
  const testImageLoad = async () => {
    if (!template) return
    const imageUrl = `http://localhost:8000${template.image_path}`
    try {
      setLoadingStatus('Testing fetch...')
      const r = await fetch(imageUrl)
      if (!r.ok) {
        console.log('❌ test fetch failed', r.status)
        setLoadingStatus(`Test fetch failed ${r.status}`)
        return
      }
      const b = await r.blob()
      console.log('✅ test fetch ok, blob size', b.size)
      setLoadingStatus('Test fetch OK')
    } catch (err) {
      console.error('❌ test image load error', err)
      setLoadingStatus(`Test error: ${err.message}`)
    } finally {
      setTimeout(() => setLoadingStatus(''), 1200)
    }
  }

  const debugBackendImages = async () => {
    try {
      const resp = await fetch('http://localhost:8000/debug/images')
      const data = await resp.json()
      console.log('🔍 Backend debug:', data)
      alert(`Backend images: fs=${data.total_images_in_fs}, metadata=${data.total_images_in_metadata}`)
    } catch (err) {
      console.error('❌ debug request failed', err)
      alert('Debug request failed (see console)')
    }
  }

  // Canvas helpers
  const addText = () => {
    if (!canvas) return
    const txt = new fabric.Textbox(logoData.text || 'Your Brand', {
      left: 120,
      top: 80,
      fontFamily: logoData.fontFamily,
      fontSize: logoData.fontSize,
      fill: logoData.textColor,
      editable: true,
      selectable: true,
      width: canvas.width - 80,
      textAlign: 'center'
    })
    canvas.add(txt)
    canvas.setActiveObject(txt)
    canvas.renderAll()
  }

  const updateSelectedObject = (property, value) => {
    if (!canvas) return
    const activeObject = canvas.getActiveObject()
    if (activeObject) {
      activeObject.set(property, value)
      canvas.requestRenderAll()
    }
  }

  const changeBackground = (color) => {
    if (!canvas) return
    canvas.backgroundColor = color
    canvas.requestRenderAll()
    setLogoData(prev => ({ ...prev, backgroundColor: color }))
  }

  const removeSelected = () => {
    if (!canvas) return
    const active = canvas.getActiveObject()
    if (active) {
      canvas.remove(active)
      canvas.requestRenderAll()
    }
  }

  const downloadLogo = () => {
    if (!canvas) return
    try {
      const dataURL = canvas.toDataURL({ format: 'png', quality: 1 })
      const link = document.createElement('a')
      link.href = dataURL
      link.download = 'custom-logo.png'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('Download failed', err)
      alert('Failed to download - check console')
    }
  }

  const reloadTemplate = () => {
    // simply re-trigger by clearing and letting useEffect run again
    setImageLoaded(false)
    setLoadingStatus('Reloading template...')
    setTimeout(() => setLoadingStatus(''), 200)
  }

  return (
    <div className="max-w-7xl mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Advanced Logo Editor</h2>
          <p className="text-sm text-gray-600">{template ? template.text.substring(0, 80) : 'No template selected'}</p>
          {loadingStatus && <p className="text-xs text-blue-600 mt-1">{loadingStatus}</p>}
        </div>
        <div className="flex gap-2">
          <button onClick={reloadTemplate} disabled={!template} className="px-3 py-1 bg-gray-200 rounded">Reload</button>
          <button onClick={onBack} className="px-3 py-1 border rounded">Back</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left controls */}
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-3">Add Text</h3>
          <input type="text" value={logoData.text} onChange={(e) => setLogoData(prev=>({...prev, text: e.target.value}))} className="w-full mb-2 p-2 border rounded" />
          <select value={logoData.fontFamily} onChange={(e)=>setLogoData(prev=>({...prev, fontFamily:e.target.value}))} className="w-full mb-2 p-2 border rounded">
            {fonts.map(f=> <option key={f} value={f}>{f}</option>)}
          </select>
          <label className="text-sm">Font size: {logoData.fontSize}px</label>
          <input type="range" min="12" max="96" value={logoData.fontSize} onChange={(e)=>setLogoData(prev=>({...prev, fontSize:parseInt(e.target.value)}))} className="w-full mb-3" />
          <div className="flex gap-2">
            <button onClick={addText} className="px-3 py-2 bg-blue-600 text-white rounded" disabled={!imageLoaded}>Add Text</button>
            <button onClick={testImageLoad} className="px-3 py-2 bg-gray-200 rounded">Test Load</button>
          </div>
        </div>

        {/* Canvas */}
        <div className="bg-white p-4 rounded shadow col-span-1 lg:col-span-1">
          <h3 className="font-semibold mb-3">Canvas</h3>
          <div className="border rounded p-2 bg-gray-50 relative" style={{minHeight: 520}}>
            <canvas ref={canvasRef} />
            {!imageLoaded && template && (
              <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center">
                <div className="text-center">
                  <div className="mb-2">🔄 Loading template...</div>
                  <div className="text-xs text-gray-600">{loadingStatus}</div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            <button onClick={removeSelected} className="px-3 py-2 bg-red-100 text-red-700 rounded" disabled={!imageLoaded}>Delete Selected</button>
            <button onClick={()=>canvas?.discardActiveObject().requestRenderAll()} className="px-3 py-2 bg-gray-100 rounded">Deselect</button>
            <button onClick={downloadLogo} className="px-3 py-2 bg-green-600 text-white rounded" disabled={!imageLoaded}>Download</button>
          </div>
        </div>

        {/* Right tools */}
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-3">Tools</h3>
          <label className="block text-sm mb-1">Background</label>
          <input type="color" value={logoData.backgroundColor} onChange={(e)=>changeBackground(e.target.value)} className="mb-3" />
          <div className="mb-3">
            <label className="block text-sm mb-1">Selected fill</label>
            <div className="grid grid-cols-4 gap-2">
              {['#111827','#ffffff','#000000','#ef4444','#3b82f6','#10b981','#f59e0b','#8b5cf6'].map(col => (
                <button key={col} style={{backgroundColor: col}} onClick={()=>updateSelectedObject('fill', col)} className="h-8 rounded border"/>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <button onClick={debugBackendImages} className="px-3 py-2 bg-indigo-50 text-indigo-700 rounded">Check backend images</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LogoEditor
