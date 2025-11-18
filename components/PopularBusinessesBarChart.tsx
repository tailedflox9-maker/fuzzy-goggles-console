
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PopularBusiness } from '../types';

interface PopularBusinessesBarChartProps {
  data: PopularBusiness[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-surface p-3 rounded-lg border border-border-color shadow-lg text-sm">
          <p className="font-bold text-text-main mb-2">{`Business ID: ${label}`}</p>
          <p className="text-primary">{`Total Interactions: ${data.interactions}`}</p>
          <ul className="mt-2 text-text-secondary list-disc list-inside">
            <li>Views: {data.details.views}</li>
            <li>Calls: {data.details.calls}</li>
            <li>WhatsApp: {data.details.whatsapp}</li>
            <li>Shares: {data.details.shares}</li>
          </ul>
        </div>
      );
    }
  
    return null;
  };

const PopularBusinessesBarChart: React.FC<PopularBusinessesBarChartProps> = ({ data }) => {
  const chartData = data.map(item => ({
    name: item.business_id,
    ...item
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis type="number" stroke="#94a3b8" fontSize={12} />
        <YAxis 
            dataKey="name" 
            type="category" 
            stroke="#94a3b8" 
            fontSize={12}
            width={60} 
            tick={{ fill: '#94a3b8' }}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} />
        <Legend wrapperStyle={{fontSize: "14px"}} />
        <Bar dataKey="interactions" name="Total Interactions" fill="#34d399" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default PopularBusinessesBarChart;
