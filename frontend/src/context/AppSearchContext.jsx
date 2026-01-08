import { createContext, useContext, useState } from "react";

const AppSearchContext = createContext();

export function AppSearchProvider({ children }) {
  const [query, setQuery] = useState("");

  return (
    <AppSearchContext.Provider value={{ query, setQuery }}>
      {children}
    </AppSearchContext.Provider>
  );
}

export function useAppSearch() {
  return useContext(AppSearchContext);
}
