
import React from 'react';

interface DashboardCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, children, className = '' }) => {
  return (
    <div className={`bg-surface rounded-xl shadow-lg p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-text-main mb-4">{title}</h3>
      <div className="h-full">{children}</div>
    </div>
  );
};

export default DashboardCard;
