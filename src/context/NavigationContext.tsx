import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { UserRole } from '../types/siakad';

export type AppView = 'landing' | 'portal' | 'php-docs' | 'auth';

export interface NavigationRecord {
  view: AppView;
  portalTab: string;
  section?: string;
  timestamp: number;
}

interface NavigationContextType {
  activeView: AppView;
  portalTab: string;
  navigateTo: (view: AppView, portalTab?: string, section?: string) => void;
  navigateToTab: (tab: string) => void;
  goBack: () => void;
  canGoBack: boolean;
  historyStack: NavigationRecord[];
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

const viewToHash = (view: AppView, portalTab?: string, section?: string): string => {
  if (section) return `#${section}`;
  if (view === 'portal') return portalTab ? `#portal-${portalTab}` : '#portal-dashboard';
  if (view === 'php-docs') return '#source-web';
  if (view === 'auth') return '#portal';
  return '#beranda';
};

const hashToState = (hash: string): { view: AppView; portalTab?: string; section?: string } => {
  const clean = hash.replace(/^#/, '').toLowerCase();
  if (clean === 'tentang' || clean === 'about') return { view: 'landing', section: 'about' };
  if (clean === 'fitur' || clean === 'services') return { view: 'landing', section: 'services' };
  if (clean === 'source-web' || clean === 'php-docs') return { view: 'php-docs' };
  if (clean === 'auth' || clean === 'portal' || clean === 'portal-akses' || clean === 'login' || clean === 'portal-autentikasi') {
    return { view: 'auth' };
  }
  if (clean.startsWith('portal-')) {
    const parts = clean.split('-');
    const tab = parts.length > 1 ? parts.slice(1).join('-') : 'ringkasan';
    return { view: 'portal', portalTab: tab };
  }
  return { view: 'landing' };
};

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParsed = hashToState(window.location.hash);
  const [activeView, setActiveView] = useState<AppView>(initialParsed.view);
  const [portalTab, setPortalTab] = useState<string>(initialParsed.portalTab || 'ringkasan');
  const [historyStack, setHistoryStack] = useState<NavigationRecord[]>([
    {
      view: initialParsed.view,
      portalTab: initialParsed.portalTab || 'ringkasan',
      section: initialParsed.section,
      timestamp: Date.now(),
    },
  ]);

  // Ref to track latest stack for popstate handling
  const stackRef = useRef(historyStack);
  stackRef.current = historyStack;

  // Initialize browser history on mount
  useEffect(() => {
    const current = stackRef.current[0];
    const hash = viewToHash(current.view, current.portalTab, current.section);
    window.history.replaceState(
      { view: current.view, portalTab: current.portalTab, section: current.section, index: 0 },
      '',
      hash
    );

    // Scroll to section if specified
    if (current.section) {
      setTimeout(() => {
        const el = document.getElementById(current.section!);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, []);

  // Central popstate listener for browser Back/Forward & mobile Back gesture
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const state = e.state as { view?: AppView; portalTab?: string; section?: string; index?: number } | null;

      if (state && state.view) {
        setActiveView(state.view);
        if (state.portalTab) {
          setPortalTab(state.portalTab);
        }

        // Sync internal stack
        setHistoryStack((prev) => {
          if (prev.length > 1) {
            return prev.slice(0, prev.length - 1);
          }
          return prev;
        });

        if (state.section) {
          setTimeout(() => {
            const el = document.getElementById(state.section!);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        // Fallback from hash when state is empty
        const parsed = hashToState(window.location.hash);
        setActiveView(parsed.view);
        if (parsed.portalTab) setPortalTab(parsed.portalTab);

        if (parsed.section) {
          setTimeout(() => {
            const el = document.getElementById(parsed.section!);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  /**
   * Navigate to a view, sub-tab, or page section
   */
  const navigateTo = useCallback(
    (view: AppView, newPortalTab?: string, section?: string) => {
      const targetTab = newPortalTab || (view === 'portal' ? portalTab : 'ringkasan');
      const hash = viewToHash(view, targetTab, section);

      const record: NavigationRecord = {
        view,
        portalTab: targetTab,
        section,
        timestamp: Date.now(),
      };

      // Push to browser history API
      window.history.pushState(
        { view, portalTab: targetTab, section, index: stackRef.current.length },
        '',
        hash
      );

      // Push to internal stack
      setHistoryStack((prev) => [...prev, record]);
      setActiveView(view);
      if (newPortalTab) setPortalTab(newPortalTab);

      if (section) {
        setTimeout(() => {
          const el = document.getElementById(section);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [portalTab]
  );

  /**
   * Navigate to a tab inside portal
   */
  const navigateToTab = useCallback(
    (tab: string) => {
      navigateTo('portal', tab);
    },
    [navigateTo]
  );

  /**
   * Context-aware Back navigation
   * Section 5 & 6:
   * - Mengarahkan ke halaman sebelumnya dalam riwayat navigasi (bukan selalu ke Beranda)
   * - Terintegrasi dengan Browser History API dan gestur Back perangkat HP
   * - Memiliki fallback kontekstual jika tidak ada riwayat
   */
  const goBack = useCallback(() => {
    // If browser history has previous internal entries
    if (window.history.state && typeof window.history.state.index === 'number' && window.history.state.index > 0) {
      window.history.back();
      return;
    }

    if (stackRef.current.length > 1) {
      window.history.back();
      return;
    }

    // Contextual intelligent fallback (jika dibuka dari direct link / tab baru)
    if (activeView === 'portal') {
      if (portalTab !== 'ringkasan' && portalTab !== 'statistik' && portalTab !== 'presensi' && portalTab !== 'jadwal') {
        navigateTo('portal', 'ringkasan');
      } else {
        navigateTo('landing');
      }
    } else if (activeView === 'php-docs') {
      navigateTo('portal');
    } else if (activeView === 'auth') {
      navigateTo('landing');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeView, portalTab, navigateTo]);

  const canGoBack = historyStack.length > 1;

  return (
    <NavigationContext.Provider
      value={{
        activeView,
        portalTab,
        navigateTo,
        navigateToTab,
        goBack,
        canGoBack,
        historyStack,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
