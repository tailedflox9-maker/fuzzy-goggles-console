
export interface AnalyticsSummary {
  total_unique_users: number;
  total_visits: number;
}

export interface DailyStat {
  date: string;
  visits: number;
}

export interface PopularBusiness {
  business_id: string;
  interactions: number;
  details: {
    views: number;
    calls: number;
    whatsapp: number;
    shares: number;
  }
}

export interface VisitLog {
  id: string;
  device_id: string;
  user_name: string;
  visited_at: string;
  page_path: string;
}

export interface TrackedUser {
  id: string;
  device_id: string;
  user_name: string;
  first_visit_at: string;
  last_visit_at: string;
  total_visits: number;
  user_agent: string;
}

export interface AllAnalyticsData {
  summary: AnalyticsSummary;
  liveUsers: number;
  dailyStats: DailyStat[];
  popularBusinesses: PopularBusiness[];
  recentVisits: VisitLog[];
  allUsers: TrackedUser[];
}
