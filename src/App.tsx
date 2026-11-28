import React, { useState } from 'react';
import { SiakadProvider, useSiakad } from './context/SiakadContext';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/landing/HeroSection';
import { PartnerMarquee } from './components/landing/PartnerMarquee';
import { AboutSection } from './components/landing/AboutSection';
import { FeaturesSection } from './components/landing/FeaturesSection';
import { TestimonialsSection } from './components/landing/TestimonialsSection';
import { FaqSection } from './components/landing/FaqSection';
import { WaliDashboard } from './components/portal/WaliDashboard';
import { GuruDashboard } from './components/portal/GuruDashboard';
import { AdminDashboard } from './components/portal/AdminDashboard';
import { SiswaDashboard } from './components/portal/SiswaDashboard';
import { PortalSidebarLayout } from './components/portal/PortalSidebarLayout';
import { PhpArchitectureModal } from './components/portal/PhpArchitectureModal';
import { ToastContainer } from './components/common/ToastContainer';
import { NotificationModal } from './components/common/NotificationModal';
import { AuthModal } from './components/common/AuthModal';
import { AuthPortalPage } from './components/portal/AuthPortalPage';
import { UserRole } from './types/siakad';
import { ShieldCheck, ArrowRight } from 'lucide-react';

const MainContent: React.FC = () => {
  const {
    currentUser,
    isAuthModalOpen,
    closeAuthModal,
  } = useSiakad();

  const {
    activeView,
    portalTab,
    navigateTo,
    navigateToTab,
    goBack,
  } = useNavigation();

  const [showNotifications, setShowNotifications] = useState(false);

  const handleOpenPortal = () => {
    if (currentUser) {
      navigateTo('portal');
    } else {
      navigateTo('auth');
    }
  };

  const handleOpenPortalWithRole = (_selectedRole?: UserRole) => {
    if (!currentUser) {
      navigateTo('auth');
      return;
    }
    const effectiveRole = currentUser.role;
    let targetTab = 'ringkasan';
    if (effectiveRole === 'WALI') targetTab = 'ringkasan';
    else if (effectiveRole === 'GURU') targetTab = 'presensi';
    else if (effectiveRole === 'ADMIN') targetTab = 'statistik';
    else if (effectiveRole === 'SISWA') targetTab = 'jadwal';
    navigateTo('portal', targetTab);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-200 selection:text-blue-900 overflow-x-hidden flex flex-col justify-between">
      {/* Show Top Navbar on Landing, Docs, and Auth views */}
      {activeView !== 'portal' && (
        <Navbar
          onOpenNotifications={() => setShowNotifications(true)}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {/* VIEW 1: LANDING PAGE */}
        {activeView === 'landing' && (
          <div>
            <HeroSection
              onOpenPortal={handleOpenPortal}
            />
            <PartnerMarquee />
            <AboutSection
              onOpenPortal={handleOpenPortal}
            />
            <FeaturesSection onOpenPortalWithRole={handleOpenPortalWithRole} />
            <TestimonialsSection />
            <FaqSection />
          </div>
        )}

        {/* VIEW 2: PORTAL WITH VERTICAL LEFT SIDEBAR LAYOUT (Strictly RBAC Authenticated) */}
        {activeView === 'portal' && (
          currentUser ? (
            <PortalSidebarLayout
              activeTab={portalTab}
              setActiveTab={navigateToTab}
              onGoBack={goBack}
              onBackToLanding={() => navigateTo('landing')}
              onOpenAuthPortal={() => navigateTo('auth')}
              onOpenPhpDocs={() => navigateTo('php-docs')}
              onOpenNotifications={() => setShowNotifications(true)}
            >
              {currentUser.role === 'WALI' && (
                <WaliDashboard activeTabProp={portalTab} onTabChange={navigateToTab} />
              )}
              {currentUser.role === 'GURU' && (
                <GuruDashboard activeTabProp={portalTab} onTabChange={navigateToTab} />
              )}
              {currentUser.role === 'ADMIN' && (
                <AdminDashboard activeTabProp={portalTab} onTabChange={navigateToTab} />
              )}
              {currentUser.role === 'SISWA' && (
                <SiswaDashboard activeTabProp={portalTab} onTabChange={navigateToTab} />
              )}
            </PortalSidebarLayout>
          ) : (
            <div className="min-h-[80vh] bg-slate-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-slate-200 text-center space-y-4 shadow-xl">
                <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">Autentikasi Diperlukan</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sesi login Anda belum aktif atau telah berakhir. Seluruh akses dashboard SIAKAD memerlukan autentikasi akun resmi yang terdaftar oleh Administrator Sekolah.
                </p>
                <button
                  onClick={() => navigateTo('auth')}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Buka Portal SIAKAD</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        )}

        {/* VIEW 3: ARCHITECTURE & PHP DOCS */}
        {activeView === 'php-docs' && (
          <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <PhpArchitectureModal onClose={goBack} />
          </div>
        )}

        {/* VIEW 4: DEDICATED AUTHENTICATION & MULTI-ROLE PORTAL GATEWAY */}
        {activeView === 'auth' && (
          <AuthPortalPage
            onGoBack={goBack}
            onBackToLanding={() => navigateTo('landing')}
            onEnterDashboard={(loggedUser) => {
              const u = loggedUser || currentUser;
              let targetTab = 'ringkasan';
              if (u?.role === 'ADMIN') targetTab = 'statistik';
              else if (u?.role === 'GURU') targetTab = 'presensi';
              else if (u?.role === 'SISWA') targetTab = 'jadwal';
              navigateTo('portal', targetTab);
            }}
          />
        )}
      </main>

      {/* Show Footer on Landing, Docs, and Auth views */}
      {activeView !== 'portal' && (
        <Footer
          onOpenPortal={handleOpenPortal}
          onOpenPhpDocs={() => navigateTo('php-docs')}
        />
      )}

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Unified Authentication Modal (Google, Email/Password, Phone OTP) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
        onLoginSuccess={() => {
          navigateTo('portal');
        }}
      />

      {/* Notifications Drawer Modal */}
      {showNotifications && (
        <NotificationModal onClose={() => setShowNotifications(false)} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <SiakadProvider>
      <NavigationProvider>
        <MainContent />
      </NavigationProvider>
    </SiakadProvider>
  );
}
