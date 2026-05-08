/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import App from './App.tsx';
import './index.css';

// --- Spotify SDK Race Condition Fix ---
// Define the global callback before loading the script to prevent race conditions
(window as any).onSpotifyWebPlaybackSDKReady = () => {
  console.log('[Augustine/Spotify] SDK Ready');
  // Dispatched event for components to listen to
  window.dispatchEvent(new Event('spotifySDKReady'));
};

const firebaseConfig = {
  apiKey: "AIzaSy_CONFIG_PLACEHOLDER",
  authDomain: "aura-dj.firebaseapp.com",
  projectId: "aura-dj",
  storageBucket: "aura-dj.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:000000000000"
};

try {
  if (!getApps().length) {
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    auth.onAuthStateChanged((user) => {
      if (user) console.log('[Augustine/Auth] Session Active');
    }, (error) => {
      if ((error as any).code === 'auth/unauthorized-domain') {
        console.warn('[Augustine/Auth] Unauthorized Domain. Ensure aura-dj.onrender.com is allowlisted in Firebase Console.');
      }
    });
  }
} catch (error) {
  console.error('[Augustine/Firebase] Initialization Failed:', error);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
