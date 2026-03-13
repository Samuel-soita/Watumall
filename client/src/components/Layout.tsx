import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Chatbot } from './Chatbot';

export const Layout = () => {
  return (
    <div className="min-h-screen bg-hologram-dark text-white font-sans selection:bg-hologram-pink selection:text-white relative">
      <Navbar />
      <main className="pt-20">
        <Outlet />
      </main>
      
      <footer className="mt-20 border-t border-white/10 py-12 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-xl font-bold holographic-text mb-4">WatuMall</h2>
          <p className="text-gray-500 text-sm">© 2026 WatuMall. Experience the future of shopping.</p>
        </div>
      </footer>

      {/* Global AI Chatbot */}
      <Chatbot />
    </div>
  );
};
