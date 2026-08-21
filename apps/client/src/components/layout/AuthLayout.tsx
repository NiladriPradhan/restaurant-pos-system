import React from 'react';
import { Outlet } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl mx-auto mb-3 shadow-md">
            POS
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Restaurant POS</h1>
          <p className="text-slate-500 text-sm mt-1">Sign in to your staff account</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
};
