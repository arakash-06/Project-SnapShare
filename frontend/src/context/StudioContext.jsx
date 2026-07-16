import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { getMyStudio } from "../services/studioService";
import { isPlatformAdmin } from "../services/authService";

const StudioContext = createContext(null);

export function StudioProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [studio, setStudio] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (authLoading || !user || isPlatformAdmin(user) || !user.studioId) {
        setStudio(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await getMyStudio();
        if (res.data?.success) {
          setStudio(res.data.studio);
        } else {
          setStudio(null);
        }
      } catch {
        setStudio(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user, authLoading]);

  return (
    <StudioContext.Provider
      value={{
        studio,
        loading,
        studioName: studio?.studioName || null,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    return { studio: null, loading: false, studioName: null };
  }
  return ctx;
}
