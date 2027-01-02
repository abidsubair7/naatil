import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import CopyrightPage from './pages/CopyrightPage';
import ContactPage from './pages/ContactPage';
import Wrapped2026Page from './pages/Wrapped2026Page';
import WrappedLivePage from './pages/WrappedLivePage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/wrapped" element={<WrappedLivePage />} />
        <Route path="/wrapped/2027" element={<Wrapped2026Page />} />
        <Route path="/wrapped/2027/:username" element={<Wrapped2026Page />} />
        <Route path="/wrapped/2026" element={<Navigate to="/wrapped/2027" replace />} />
        <Route path="/wrapped/2026/:username" element={<Wrapped2026Page />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/copyright" element={<CopyrightPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
