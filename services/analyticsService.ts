
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AnalyticsSummary, DailyStat, PopularBusiness, VisitLog, TrackedUser } from '../types';

// FIX: Cast `import.meta` to `any` to access `env` properties. This is necessary because
// the TypeScript configuration is missing Vite's client-side environment variable types.
const analyticsUrl = (import.meta as any).env.VITE_ANALYTICS_SUPABASE_URL || '';
const analyticsAnonKey = (import.meta as any).env.VITE_ANALYTICS_SUPABASE_ANON_KEY || '';

if (!analyticsUrl || !analyticsAnonKey) {
  console.error('Analytics Supabase URL or Anon Key is missing!');
}

const analyticsClient: SupabaseClient = createClient(analyticsUrl, analyticsAnonKey);

export const getSummary = async (): Promise<AnalyticsSummary> => {
  const { data, error } = await analyticsClient
    .from('analytics_summary')
    .select('total_unique_users, total_visits')
    .eq('id', 1)
    .single();

  if (error) {
    console.error('Error fetching analytics summary:', error);
    return { total_unique_users: 0, total_visits: 0 };
  }
  return data || { total_unique_users: 0, total_visits: 0 };
};

export const getLiveUsersCount = async (): Promise<number> => {
  const ACTIVE_THRESHOLD = 60000; // Active within the last 60 seconds
  const threshold = new Date(Date.now() - ACTIVE_THRESHOLD).toISOString();

  const { count, error } = await analyticsClient
    .from('live_users')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .gte('last_ping', threshold);

  if (error) {
    console.error('Error fetching live users count:', error);
    return 0;
  }
  return count || 0;
};

export const getDailyStats = async (days: number = 7): Promise<DailyStat[]> => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const { data, error } = await analyticsClient
      .from('visit_logs')
      .select('visited_at')
      .gte('visited_at', startDate.toISOString());

    if (error) {
        console.error('Error fetching daily stats:', error);
        return [];
    }

    const dailyData: Record<string, number> = {};
    for (let i = 0; i < days; i++) {
        const d = new Date(startDate);
        d.setDate(d.getDate() + i);
        const dateString = d.toISOString().split('T')[0];
        dailyData[dateString] = 0;
    }

    data?.forEach(log => {
      const date = new Date(log.visited_at).toISOString().split('T')[0];
      if(dailyData[date] !== undefined) {
         dailyData[date]++;
      }
    });

    return Object.entries(dailyData)
      .map(([date, visits]) => ({ date, visits }))
      .sort((a, b) => a.date.localeCompare(b.date));
};

export const getPopularBusinesses = async (limit: number = 10): Promise<PopularBusiness[]> => {
  const { data, error } = await analyticsClient
    .from('business_interactions')
    .select('business_id, event_type')
    .limit(1000); // Fetch recent 1000 interactions to calculate popularity

  if (error) {
    console.error('Error fetching business interactions:', error);
    return [];
  }

  const counts: Record<string, { total: number; views: number; calls: number; whatsapp: number; shares: number; }> = {};
  
  data.forEach(item => {
    if (!counts[item.business_id]) {
      counts[item.business_id] = { total: 0, views: 0, calls: 0, whatsapp: 0, shares: 0 };
    }
    counts[item.business_id].total++;
    if (item.event_type === 'view') counts[item.business_id].views++;
    else if (item.event_type === 'call') counts[item.business_id].calls++;
    else if (item.event_type === 'whatsapp') counts[item.business_id].whatsapp++;
    else if (item.event_type === 'share') counts[item.business_id].shares++;
  });

  const sorted = Object.entries(counts)
    .map(([businessId, stats]) => ({
      business_id: businessId,
      interactions: stats.total,
      details: {
        views: stats.views,
        calls: stats.calls,
        whatsapp: stats.whatsapp,
        shares: stats.shares,
      }
    }))
    .sort((a, b) => b.interactions - a.interactions)
    .slice(0, limit);
  
  return sorted;
};


export const getRecentVisits = async (limit: number = 10): Promise<VisitLog[]> => {
  const { data, error } = await analyticsClient
    .from('visit_logs')
    .select('id, device_id, user_name, visited_at, page_path')
    .order('visited_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent visits:', error);
    return [];
  }
  return data || [];
};

export const getAllUsers = async (): Promise<TrackedUser[]> => {
  const { data, error } = await analyticsClient
    .from('user_tracking')
    .select('id, device_id, user_name, first_visit_at, last_visit_at, total_visits, user_agent')
    .order('last_visit_at', { ascending: false });

  if (error) {
    console.error('Error fetching all users:', error);
    return [];
  }
  return data || [];
};
