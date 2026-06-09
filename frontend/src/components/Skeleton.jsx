import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 shadow-sm animate-pulse">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
          <div className="h-8 w-16 bg-slate-300 dark:bg-slate-700 rounded-lg"></div>
        </div>
        <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
      <div className="mt-4 h-3 w-36 bg-slate-200 dark:bg-slate-800 rounded"></div>
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl overflow-hidden animate-pulse">
      <div className="p-5 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded"></div>
        <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
      <div className="p-0 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 dark:bg-slate-900/50 border-b border-slate-250/50 dark:border-slate-800/50">
              {Array.from({ length: cols }).map((_, idx) => (
                <th key={idx} className="p-4">
                  <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, rIdx) => (
              <tr key={rIdx} className="border-b border-slate-100 dark:border-slate-800/50">
                {Array.from({ length: cols }).map((_, cIdx) => (
                  <td key={cIdx} className="p-4">
                    <div className={`h-4 bg-slate-200 dark:bg-slate-800 rounded ${cIdx === 0 ? 'w-32' : 'w-20'}`}></div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ChartSkeleton = () => {
  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 shadow-sm animate-pulse space-y-4">
      <div className="flex justify-between items-center">
        <div className="h-5 w-36 bg-slate-200 dark:bg-slate-800 rounded"></div>
        <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
      </div>
      <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-end justify-between p-4 gap-2">
        <div className="h-1/3 w-full bg-slate-200 dark:bg-slate-800 rounded-t"></div>
        <div className="h-2/3 w-full bg-slate-200 dark:bg-slate-800 rounded-t"></div>
        <div className="h-1/2 w-full bg-slate-200 dark:bg-slate-800 rounded-t"></div>
        <div className="h-4/5 w-full bg-slate-200 dark:bg-slate-800 rounded-t"></div>
        <div className="h-3/4 w-full bg-slate-200 dark:bg-slate-800 rounded-t"></div>
        <div className="h-1/2 w-full bg-slate-200 dark:bg-slate-800 rounded-t"></div>
        <div className="h-5/6 w-full bg-slate-200 dark:bg-slate-800 rounded-t"></div>
      </div>
    </div>
  );
};
