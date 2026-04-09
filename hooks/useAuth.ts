import { useEffect, useState } from 'react';

interface SessionUser {
  id: string;
  email: string;
  name: string;
  image?: string;
}

interface Session {
  user: SessionUser;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch('/api/auth/session');
        if (response.ok) {
          const data = await response.json();
          setSession(data);
        }
      } catch (error) {
        console.error('Failed to fetch session:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  return { session, isLoading };
}
