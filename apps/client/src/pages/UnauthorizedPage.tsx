import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { APP_ROUTES } from '../config/routes';
import { useAuth } from '../contexts/AuthContext';

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center bg-white rounded-2xl p-8 border border-slate-200 shadow-xl">
        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          <ShieldAlert className="w-10 h-10" />
        </div>
        
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">403</h1>
        <h2 className="text-xl font-bold text-slate-800 mt-1">Access Denied</h2>
        
        <p className="text-slate-600 text-sm mt-3 leading-relaxed">
          Sorry, your role <span className="font-semibold text-red-600 uppercase">({user?.role || 'Guest'})</span> does not have permission to access this page or resource.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          
          <button
            onClick={() => navigate(APP_ROUTES.DASHBOARD)}
            className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 text-sm shadow-sm"
          >
            <Home className="w-4 h-4" /> Go to Home
          </button>
        </div>
      </div>
    </div>
  );
};
