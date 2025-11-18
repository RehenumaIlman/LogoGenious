// REPLACE your current App.jsx with this:
import React, { useState } from 'react'
import LogoSearch from './components/new/LogoSearch'
import ColorTemplate from './components/new/ColorTemplate'
import GradientTemplate from './components/new/GradientTemplate'
import TextLogoMaker from './components/new/TextLogoMaker'
import UniversalLogoEditor from './components/new/UniversalLogoEditor'
import AILogoGenerator from './components/new/AILogoGenerator'

function App() {
  const [activeTab, setActiveTab] = useState('search')
  const [editorData, setEditorData] = useState({
    isOpen: false,
    initialImage: null,
    initialType: 'blank',
    templateData: null
  })

  // Handle template selection from AI search
const handleTemplateSelect = (template) => {
  console.log('📝 Template selected for editing:', template);
  setEditorData({
    isOpen: true,
    initialImage: null,
    initialType: 'template',
    templateData: template
  })
  setActiveTab('editor')
}

  // Handle AI generated logo for editing
const handleGeneratedLogoEdit = (logoUrl, prompt) => {
  console.log('🎨 AI Generated logo for editing:', logoUrl);
  setEditorData({
    isOpen: true,
    initialImage: logoUrl,
    initialType: 'generated', 
    templateData: { text: prompt }
  })
  setActiveTab('editor')
}

  // Handle text logo creation
  const handleTextLogoCreate = () => {
    setEditorData({
      isOpen: true,
      initialImage: null,
      initialType: 'text',
      templateData: null
    })
    setActiveTab('editor')
  }

  // Handle back from editor
  const handleBackFromEditor = () => {
    setEditorData({
      isOpen: false,
      initialImage: null,
      initialType: 'blank',
      templateData: null
    })
    setActiveTab('search')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header - Only show when not in editor */}
      {!editorData.isOpen && (
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">LG</span>
                </div>
                <h1 className="ml-3 text-2xl font-bold text-gray-900">LogoGenius</h1>
              </div>
              <nav className="flex space-x-8">
                {[
                  { id: 'search', name: 'AI Search' },
                  { id: 'ai-generate', name: 'AI Generate' },
                  { id: 'text', name: 'Text Logos' },
                  { id: 'colors', name: 'Colors' },
                  { id: 'gradients', name: 'Gradients' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-2 text-sm font-medium rounded-md ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {editorData.isOpen ? (
          <UniversalLogoEditor 
            initialImage={editorData.initialImage}
            initialType={editorData.initialType}
            templateData={editorData.templateData}
            onBack={handleBackFromEditor}
          />
        ) : (
          <>
            {activeTab === 'search' && <LogoSearch onTemplateSelect={handleTemplateSelect} />}
            {activeTab === 'text' && <TextLogoMaker onEditInEditor={handleTextLogoCreate} />}
            {activeTab === 'colors' && <ColorTemplate />}
            {activeTab === 'gradients' && <GradientTemplate />}
            {activeTab === 'ai-generate' && <AILogoGenerator onEditLogo={handleGeneratedLogoEdit} />}
          </>
        )}
      </main>
    </div>
  )
}

export default App