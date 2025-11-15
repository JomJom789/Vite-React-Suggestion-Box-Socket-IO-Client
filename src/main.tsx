
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { setupMockServer } from './mockServer/setupMockServer.ts';

// Setup mock server in development mode
if (import.meta.env.DEV) {
  setupMockServer();
}

createRoot(document.getElementById("root")!).render(<App />);
