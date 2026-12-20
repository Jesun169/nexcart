import React, { createContext, useContext } from 'react';
import { useUser, useAuth as useClerkAuth } from '@clerk/react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { user, isLoaded, isSignedIn } = useUser();
  const { signOut, getToken } = useClerkAuth();

  const normalizedUser = user
    ? {
      id: user.id,
      clerkId: user.id,
      email: user.primaryEmailAddress?.emailAddress || null,
      name: user.fullName || user.username || 'User',
      role: user.publicMetadata?.role || 'customer',
      imageUrl: user.imageUrl,
    }
    : null;

  const value = {
    user: normalizedUser,
    loading: !isLoaded,
    isSignedIn: !!isSignedIn,
    getToken,
    logout: signOut,

    // Legacy no-ops so old code paths don't crash if still referenced
    login: async () => ({ success: false, message: 'Use Clerk sign-in' }),
    register: async () => ({ success: false, message: 'Use Clerk sign-up' }),
    loginDemo: async () => ({ success: false, message: 'Demo login removed' }),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);