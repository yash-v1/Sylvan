import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { syncSocialFromSupabase } from './lib/socialStore';
import { FeedPage } from './pages/FeedPage';
import { ExplorePage } from './pages/ExplorePage';
import { CommunitiesPage } from './pages/CommunitiesPage';
import { CommunityDetailPage } from './pages/CommunityDetailPage';
import { WhatIfPage } from './pages/WhatIfPage';
import { SpeciesDirectoryPage } from './pages/SpeciesDirectoryPage';
import { SpeciesProfilePage } from './pages/SpeciesProfilePage';

export default function App() {
  useEffect(() => {
    syncSocialFromSupabase();
  }, []);

  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<FeedPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/communities/:slug" element={<CommunityDetailPage />} />
          <Route path="/what-if" element={<WhatIfPage />} />
          <Route path="/species" element={<SpeciesDirectoryPage />} />
          <Route path="/species/:slug" element={<SpeciesProfilePage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
