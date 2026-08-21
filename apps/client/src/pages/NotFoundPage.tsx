import React from 'react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
      <div className="text-7xl font-black text-slate-200">404</div>
      <h2 className="text-2xl font-bold text-slate-700">Page Not Found</h2>
      <p className="text-slate-500 text-sm">The page you are looking for does not exist.</p>
      <a
        href="/"
        className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
      >
        Back to Dashboard
      </a>
    </div>
  );
};
