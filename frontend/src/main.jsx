import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider, useAuth } from '@clerk/react';
import App from './App.jsx';
import './index.css';
import { setTokenGetter } from './services/api';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Clerk Publishable Key');
}

// Component that registers Clerk's getToken into the api module
const TokenBridge = ({ children }) => {
  const { getToken } = useAuth();
  setTokenGetter(getToken);
  return children;
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <TokenBridge>
        <App />
      </TokenBridge>
    </ClerkProvider>
  </React.StrictMode>
);