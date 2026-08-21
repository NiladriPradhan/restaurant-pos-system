import React from 'react';

interface ReportCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  color?: 'blue' | 'emerald' | 'amber' | 'purple' | 'red' | 'indigo';
}

export const ReportCard: React.FC<ReportCardProps> = ({
  title,
  value,
  subtext,
  icon,
  color = 'blue',
}) => {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    amber: 'bg-amber-50 text-amber-600 border-amber-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-200',
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
      <div>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
        <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
        {subtext && <p className="text-xs text-slate-500 font-medium mt-1">{subtext}</p>}
      </div>

      {icon && (
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xs ${colorMap[color]}`}>
          {icon}
        </div>
      )}
    </div>
  );
};
