import React from 'react';
import { createRoot } from 'react-dom/client';

import CapturedModal from './captured';

import '../assets/captured-modal.css';
import '../assets/extension-main.css';
import '../assets/image-editor.css';

createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <CapturedModal reset={() => {}} />
  </React.StrictMode>
);
