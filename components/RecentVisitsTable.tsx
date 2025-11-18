
import React from 'react';
import { VisitLog } from '../types';

interface RecentVisitsTableProps {
  data: VisitLog[];
}

const RecentVisitsTable: React.FC<RecentVisitsTableProps> = ({ data }) => {
    
  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-text-secondary">
        <thead className="text-xs text-text-secondary uppercase bg-background">
          <tr>
            <th scope="col" className="px-4 py-3">User</th>
            <th scope="col" className="px-4 py-3">Time</th>
            <th scope="col" className="px-4 py-3 hidden sm:table-cell">Device ID</th>
          </tr>
        </thead>
        <tbody>
          {data.map((visit) => (
            <tr key={visit.id} className="border-b border-border-color hover:bg-border-color/20">
              <td className="px-4 py-3 font-medium text-text-main whitespace-nowrap">{visit.user_name || 'Anonymous'}</td>
              <td className="px-4 py-3">{timeAgo(visit.visited_at)}</td>
              <td className="px-4 py-3 hidden sm:table-cell truncate max-w-xs">{visit.device_id}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentVisitsTable;
