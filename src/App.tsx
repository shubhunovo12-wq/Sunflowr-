import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SavedDrawer } from './components/SavedDrawer';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_HOME_CONTENT,
  DEFAULT_SITE_SETTINGS,
  STARTER_ARTICLES,
  STARTER_CIRCLE_PROPOSALS,
  STARTER_COMMUNITIES,
  STARTER_EVENTS,
  STARTER_MEDIA_ASSETS,
  STARTER_PROGRAMS,
  STARTER_WHATSAPP_GROUPS,
} from './data/starterContent';
import { useSavedItems } from './hooks/useSavedItems';
import { loadPublicSiteData, type PublicSiteBundle } from './lib/dataService';
import { auth, db, isBootstrappedAdminEmail, testConnection } from './lib/firebase';
import { RouterProvider, useRouter } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { AdminAuthGate } from './pages/admin/AdminAuthGate';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { CommunitiesPage } from './pages/CommunitiesPage';
import { CommunityDetailPage } from './pages/CommunityDetailPage';
import { ContactPage } from './pages/ContactPage';
import { EducationPage } from './pages/EducationPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';

const INITIAL_BUNDLE: PublicSiteBundle = {
  settings: DEFAULT_SITE_SETTINGS,
  homeContent: DEFAULT_HOME_CONTENT,
  aboutContent: DEFAULT_ABOUT_CONTENT,
  communities: STARTER_COMMUNITIES,
  groups: STARTER_WHATSAPP_GROUPS,
  programs: STARTER_PROGRAMS,
  events: STARTER_EVENTS,
  media: STARTER_MEDIA_ASSETS,
  articles: STARTER_ARTICLES,
  circleProposals: STARTER_CIRCLE_PROPOSALS,
  partners: [],
  usingStarterFallback: true,
};

function SunflowrShell() {
  const { route } = useRouter();
  const [siteData, setSiteData] = useState<PublicSiteBundle>(INITIAL_BUNDLE);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

  const savedStore = useSavedItems();

  const fetchSiteData = useCallback(async () => {
    const data = await loadPublicSiteData();
    setSiteData(data);
  }, []);

  useEffect(() => {
    testConnection();
    fetchSiteData();
  }, [fetchSiteData]);

  // Press '/' outside inputs to open Global Search instantly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (route.path === '/admin') return;
      const target = e.target as HTMLElement | null;
      const isField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (e.key === '/' && !isField) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [route.path]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser || !currentUser.emailVerified) {
        setIsAuthorizedAdmin(false);
        setAuthReady(true);
        return;
      }
      if (isBootstrappedAdminEmail(currentUser.email)) {
        setIsAuthorizedAdmin(true);
        setAuthReady(true);
        return;
      }
      try {
        const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAuthorizedAdmin(adminDoc.exists());
      } catch {
        setIsAuthorizedAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // Private Administrator Dashboard route
  if (route.path === '/admin') {
    return (
      <AdminAuthGate
        user={user}
        authReady={authReady}
        isAuthorizedAdmin={isAuthorizedAdmin}
      >
        {user ? (
          <AdminDashboard user={user} onPublicDataChanged={fetchSiteData} />
        ) : null}
      </AdminAuthGate>
    );
  }

  // Match dynamic detail routes
  const communitySlugMatch = route.path.match(/^\/communities\/([a-z0-9-]+)$/i);
  const eventSlugMatch = route.path.match(/^\/events\/([a-z0-9-]+)$/i);
  const articleSlugMatch = route.path.match(/^\/articles\/([a-z0-9-]+)$/i);

  let pageView = (
    <HomePage
      homeContent={siteData.homeContent}
      communities={siteData.communities}
      groups={siteData.groups}
      programs={siteData.programs}
      events={siteData.events}
      articles={siteData.articles}
      circleProposals={siteData.circleProposals}
      partners={siteData.partners}
      isSaved={savedStore.isSaved}
      onToggleSave={savedStore.toggleSave}
      hasRaisedHand={savedStore.hasRaisedHand}
      onMarkHandRaised={savedStore.markHandRaised}
    />
  );

  if (route.path === '/about') {
    pageView = <AboutPage aboutContent={siteData.aboutContent} />;
  } else if (route.path === '/education') {
    pageView = (
      <EducationPage
        programs={siteData.programs}
        communities={siteData.communities}
        isSaved={savedStore.isSaved}
        onToggleSave={savedStore.toggleSave}
      />
    );
  } else if (route.path === '/articles') {
    pageView = (
      <ArticlesPage
        articles={siteData.articles}
        isSaved={savedStore.isSaved}
        onToggleSave={savedStore.toggleSave}
        defaultCategoryParam={route.params.category}
        autoOpenSubmit={route.params.submit === '1'}
      />
    );
  } else if (articleSlugMatch) {
    const slug = articleSlugMatch[1].toLowerCase();
    const article = siteData.articles.find((a) => a.slug.toLowerCase() === slug);
    pageView = (
      <ArticleDetailPage
        article={article}
        allArticles={siteData.articles}
        isSaved={savedStore.isSaved}
        onToggleSave={savedStore.toggleSave}
      />
    );
  } else if (route.path === '/communities') {
    pageView = (
      <CommunitiesPage
        communities={siteData.communities}
        groups={siteData.groups}
        events={siteData.events}
        articles={siteData.articles}
        circleProposals={siteData.circleProposals}
        isSaved={savedStore.isSaved}
        onToggleSave={savedStore.toggleSave}
        hasRaisedHand={savedStore.hasRaisedHand}
        onMarkHandRaised={savedStore.markHandRaised}
      />
    );
  } else if (communitySlugMatch) {
    const slug = communitySlugMatch[1].toLowerCase();
    const community = siteData.communities.find((c) => c.slug.toLowerCase() === slug);
    const commGroups = community
      ? siteData.groups.filter((g) => g.communityId === community.id)
      : [];
    const relEvents = community
      ? siteData.events.filter((e) => e.relatedCommunityId === community.id)
      : [];
    pageView = (
      <CommunityDetailPage
        community={community}
        groups={commGroups}
        relatedEvents={relEvents}
      />
    );
  } else if (route.path === '/events') {
    pageView = (
      <EventsPage
        events={siteData.events}
        isSaved={savedStore.isSaved}
        onToggleSave={savedStore.toggleSave}
      />
    );
  } else if (eventSlugMatch) {
    const slug = eventSlugMatch[1].toLowerCase();
    const event = siteData.events.find((e) => e.slug.toLowerCase() === slug);
    const relatedCommunity = event
      ? siteData.communities.find((c) => c.id === event.relatedCommunityId)
      : undefined;
    pageView = (
      <EventDetailPage
        event={event}
        relatedCommunity={relatedCommunity}
        isSaved={savedStore.isSaved}
        onToggleSave={savedStore.toggleSave}
      />
    );
  } else if (route.path === '/contact') {
    pageView = (
      <ContactPage
        settings={siteData.settings}
        defaultTypeParam={route.params.type}
      />
    );
  } else if (route.path === '/privacy') {
    pageView = <LegalPage type="privacy" />;
  } else if (route.path === '/terms') {
    pageView = <LegalPage type="terms" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#201B2B] pb-16 md:pb-0">
      <SiteHeader
        announcementText={siteData.settings.announcementText}
        savedCount={savedStore.savedItems.length}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSaved={() => setSavedOpen(true)}
      />
      <main className="flex-1">{pageView}</main>
      <SiteFooter settings={siteData.settings} />
      <MobileBottomNav
        savedCount={savedStore.savedItems.length}
        onOpenSaved={() => setSavedOpen(true)}
      />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        communities={siteData.communities}
        groups={siteData.groups}
        programs={siteData.programs}
        events={siteData.events}
        articles={siteData.articles}
        circleProposals={siteData.circleProposals}
      />

      <SavedDrawer
        open={savedOpen}
        onClose={() => setSavedOpen(false)}
        items={savedStore.savedItems}
        onRemove={savedStore.removeSaved}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <RouterProvider>
          <SunflowrShell />
        </RouterProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
