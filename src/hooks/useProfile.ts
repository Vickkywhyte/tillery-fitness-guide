"use client";

import { useEffect, useState, useCallback } from "react";
import type { Profile } from "@/types/profile";

const STORAGE_KEY = "tillery-profile";

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProfile(JSON.parse(raw));
    } catch {
      // corrupted data — treat as no profile
    }
    setIsLoaded(true);
  }, []);

  const saveProfile = useCallback((p: Profile) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    setProfile(p);
  }, []);

  const clearProfile = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(null);
  }, []);

  return { profile, saveProfile, clearProfile, isLoaded };
}
