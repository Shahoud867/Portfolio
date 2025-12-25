// src/components/Layout.js
import React from 'react';

const Layout = ({ children }) => {
  return (
    <div className="relative min-h-screen bg-gray-900 text-white overflow-hidden">
      {children}
    </div>
  );
};

export default Layout;
