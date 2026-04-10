import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import DocumentContent from './pages/DocumentContent';
import GeneratedContent from './pages/GeneratedContent';
import DocumentHistory from './pages/DocumentHistory';
import DocumentSummarize from './pages/DocumentSummarize';
import AIGeneratingModal from './pages/AIGeneratingModal';
import MyDocuments from './pages/MyDocuments';
import QuizPage from './pages/QuizPage';
import EssayPage from './pages/EssayPage';
import MindmapPage from './pages/MindmapPage';

function App() {
  return (
    <Routes>
      {/* Redirect root to login page by default */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/my-documents" element={<MyDocuments />} />
      <Route path="/document-content" element={<DocumentContent />} />
      <Route path="/generated-content" element={<GeneratedContent />} />
      <Route path="/document-history" element={<DocumentHistory />} />
      <Route path="/document-summarize" element={<DocumentSummarize />} />
      <Route path="/quiz" element={<QuizPage />} />
      <Route path="/essay" element={<EssayPage />} />
      <Route path="/mindmap" element={<MindmapPage />} />
      <Route path="/ai-generating" element={<AIGeneratingModal open={true} onCancel={() => window.history.back()} />} />
    </Routes>
  );
}

export default App;