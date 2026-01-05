import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ResumeList from './pages/ResumeList';
import ResumeForm from './pages/ResumeForm';
import ResumeDetails from './pages/ResumeDetails';
import InterviewSetup from './pages/InterviewSetup';
import InterviewSession from './pages/InterviewSession';
import InterviewHistory from './pages/InterviewHistory';
import { Toaster } from "@/components/ui/sonner"
import { History, FileText } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background font-sans text-foreground">
        <nav className="border-b bg-card p-4 mb-8">
          <div className="container mx-auto flex items-center justify-between">
            <Link to="/" className="text-xl font-bold text-primary tracking-tight">AI Interview Simulator</Link>
            <div className="flex gap-4">
              <Link to="/" className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
                <FileText className="w-4 h-4" /> Resumes
              </Link>
              <Link to="/history" className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
                <History className="w-4 h-4" /> History
              </Link>
            </div>
          </div>
        </nav>
        <main>
          <Routes>
            <Route path="/" element={<ResumeList />} />
            <Route path="/resumes/new" element={<ResumeForm />} />
            <Route path="/resumes/:id" element={<ResumeDetails />} />
            <Route path="/interview/new" element={<InterviewSetup />} />
            <Route path="/interview/:id" element={<InterviewSession />} />
            <Route path="/history" element={<InterviewHistory />} />
          </Routes>
        </main>
        <Toaster />
      </div>
    </Router>
  );
}

export default App;
