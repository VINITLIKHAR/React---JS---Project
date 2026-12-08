import React from 'react';
import { Toaster } from 'react-hot-toast';      // NEW
import AppRoutes from './routes/AppRoutes';

const App = () => {
  return (
    <>
      <Toaster position="top-right" />          {/* NEW */}
      <AppRoutes />
    </>
  );
};

export default App;