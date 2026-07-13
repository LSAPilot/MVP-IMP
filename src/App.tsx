import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Tooltip } from '@base-ui/react/tooltip';
import { PluginProvider } from './components/plugin/PluginProvider';
import Home from './pages/Home';
import NewspaperPage from './pages/NewspaperPage';
import SocialPage from './pages/SocialPage';
import BlogPage from './pages/BlogPage';
import ChatPage from './pages/ChatPage';
import { Analytics } from "@vercel/analytics/next"

export default function App() {
  return (
    <>
      <Analytics />
        <PluginProvider>
          <Tooltip.Provider delay={140} closeDelay={0}>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/zeitung" element={<NewspaperPage />} />
                <Route path="/social" element={<SocialPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </Tooltip.Provider>
        </PluginProvider>
    </>
  );
}
