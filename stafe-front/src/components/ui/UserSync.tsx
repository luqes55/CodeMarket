'use client';

import { useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';

export default function UserSync() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    const syncUser = async () => {
      try {
        const token = await getToken();

        if (!token) {
          console.error('No Clerk token');
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users/me`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          },
        );

        if (!response.ok) {
          const error = await response.text();

          console.error(
            'Error sincronizando usuario:',
            response.status,
            error,
          );

          return;
        }

      } catch (error) {
        console.error(
          'Error conectando con el backend:',
          error,
        );
      }
    };

    syncUser();
  }, [isLoaded, isSignedIn, getToken]);

  return null;
}