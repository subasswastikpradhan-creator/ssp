/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from './firebase';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';
import { fetchUploadedFile, loadPortfolioData } from './lib/portfolioService';
import type { PortfolioState, UploadedFileRecord } from './types/portfolio';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StorySection } from './components/StorySection';
import { EducationSection } from './components/EducationSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { InterestsSection } from './components/InterestsSection';
import { ConnectSection } from './components/ConnectSection';
import { Footer } from './components/Footer';
import { BackToTop } from './components/BackToTop';
import { CvModal } from './components/CvModal';
import { AdminDashboardModal, type AdminTab } from './components/AdminDashboardModal';

function SkyverseApp() {
  const [portfolio, setPortfolio] = useState<PortfolioState>(DEFAULT_PORTFOLIO);
  const [user, setUser] = useState<User | null>(null);

  // Admin Studio state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab>('identity');

  // CV Modal state
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [cvLoading, setCvLoading] = useState(false);
  const [cvFile, setCvFile] = useState<UploadedFileRecord | null>(null);

  const refreshPublicPortfolio = useCallback(async () => {
    try {
      const data = await loadPortfolioData(false);
      setPortfolio(data);
    } catch (error) {
      console.error('Falling back to default Skyverse portfolio data:', error);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    void refreshPublicPortfolio();
    return unsubscribe;
  }, [refreshPublicPortfolio]);

  const handleOpenAdmin = (tab: AdminTab = 'identity') => {
    setAdminTab(tab);
    setAdminOpen(true);
  };

  const handleOpenCv = async () => {
    setCvModalOpen(true);
    if (portfolio.profile.cvFileId) {
      setCvLoading(true);
      try {
        const record = await fetchUploadedFile(portfolio.profile.cvFileId);
        setCvFile(record);
      } catch {
        setCvFile(null);
      } finally {
        setCvLoading(false);
      }
    } else {
      setCvFile(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100 skyverse-grid-bg">
      <LoadingScreen
        brandName={portfolio.profile.brandName}
        greeting={portfolio.profile.greeting}
        tagline={portfolio.profile.tagline}
      />

      <Navbar
        brandName={portfolio.profile.brandName}
        onDownloadCv={() => void handleOpenCv()}
        onOpenAdmin={() => handleOpenAdmin('identity')}
      />

      <main>
        <HeroSection profile={portfolio.profile} education={portfolio.education} />
        <StorySection story={portfolio.story} />
        <EducationSection education={portfolio.education} />
        <SkillsSection skills={portfolio.skills} />
        <ProjectsSection
          projects={portfolio.projects}
          onOpenAdminProjects={() => handleOpenAdmin('projects')}
        />
        <InterestsSection />
        <ConnectSection connect={portfolio.connect} />
      </main>

      <Footer
        profile={portfolio.profile}
        connect={portfolio.connect}
        onDownloadCv={() => void handleOpenCv()}
        onOpenAdmin={() => handleOpenAdmin('identity')}
      />

      <BackToTop />

      <CvModal
        open={cvModalOpen}
        loading={cvLoading}
        profile={portfolio.profile}
        cvFile={cvFile}
        onClose={() => setCvModalOpen(false)}
        onOpenAdmin={() => handleOpenAdmin('identity')}
      />

      <AdminDashboardModal
        open={adminOpen}
        initialTab={adminTab}
        user={user}
        portfolio={portfolio}
        onClose={() => setAdminOpen(false)}
        onRefreshPublic={refreshPublicPortfolio}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SkyverseApp />
    </ErrorBoundary>
  );
}
