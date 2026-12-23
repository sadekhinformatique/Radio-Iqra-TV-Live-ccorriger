import { createContext, useContext, type PropsWithChildren } from 'react';

import { useOnDemandCatalog, type OnDemandCatalogValue } from './useOnDemandCatalog';

const CatalogContext = createContext<OnDemandCatalogValue | null>(null);

/** Catalogue on-demand partagé (catalogue, détail, recherche, favoris). */
export function CatalogProvider({ children }: PropsWithChildren) {
  const catalog = useOnDemandCatalog();
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): OnDemandCatalogValue {
  const value = useContext(CatalogContext);
  if (value === null) throw new Error('useCatalog doit être utilisé dans <CatalogProvider>.');
  return value;
}
