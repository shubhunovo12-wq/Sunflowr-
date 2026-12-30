import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

interface RouteState {
  path: string;
  params: Record<string, string>;
  hashSection: string;
}

interface RouterContextValue {
  route: RouteState;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  route: { path: '/', params: {}, hashSection: '' },
  navigate: () => {},
});

function parseHash(): RouteState {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathAndQuery, hashSection = ''] = raw.split('#');
  const [pathnameRaw, queryString = ''] = (pathAndQuery || '/').split('?');
  const path = pathnameRaw.startsWith('/') ? pathnameRaw : `/${pathnameRaw}`;
  const cleanPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  const search = new URLSearchParams(queryString);
  const params: Record<string, string> = {};
  search.forEach((value, key) => {
    params[key] = value;
  });
  return { path: cleanPath || '/', params, hashSection };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteState>(() => parseHash());

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setRoute(next);
      if (next.hashSection) {
        requestAnimationFrame(() => {
          const el = document.getElementById(next.hashSection);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('#') ? to : `#${to.startsWith('/') ? to : `/${to}`}`;
    if (window.location.hash === normalized) {
      const next = parseHash();
      setRoute(next);
      if (next.hashSection) {
        const el = document.getElementById(next.hashSection);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    window.location.hash = normalized;
  }, []);

  return (
    <RouterContext.Provider value={{ route, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}
