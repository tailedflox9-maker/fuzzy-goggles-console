
import React, { useState, useEffect, useCallback } from 'react';
import { AllAnalyticsData } from './types';
import * as AnalyticsService from './services/analyticsService';
import StatCard from './components/StatCard';
import DashboardCard from './components/DashboardCard';
import LoadingSpinner from './components/LoadingSpinner';
import VisitsLineChart from './components/VisitsLineChart';
import PopularBusinessesBarChart from './components/PopularBusinessesBarChart';
import RecentVisitsTable from './components/RecentVisitsTable';

const App: React.FC = () => {
    const [data, setData] = useState<AllAnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [summary, liveUsers, dailyStats, popularBusinesses, recentVisits, allUsers] = await Promise.all([
                AnalyticsService.getSummary(),
                AnalyticsService.getLiveUsersCount(),
                AnalyticsService.getDailyStats(7),
                AnalyticsService.getPopularBusinesses(10),
                AnalyticsService.getRecentVisits(10),
                AnalyticsService.getAllUsers(),
            ]);

            setData({
                summary,
                liveUsers,
                dailyStats,
                popularBusinesses,
                recentVisits,
                allUsers,
            });
        } catch (err) {
            console.error(err);
            setError('Failed to fetch analytics data. Please check the console and your Supabase configuration.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const intervalId = setInterval(fetchData, 30000); // Refresh every 30 seconds
        return () => clearInterval(intervalId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const renderDashboard = () => {
        if (!data) return <p>No data available.</p>;

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Stat Cards */}
                <StatCard title="Total Visits" value={data.summary.total_visits} icon="fa-chart-line" colorClass="bg-sky-500" />
                <StatCard title="Unique Users" value={data.summary.total_unique_users} icon="fa-users" colorClass="bg-emerald-500" />
                <StatCard title="Live Users" value={data.liveUsers} icon="fa-wifi" colorClass="bg-amber-500" />
                <StatCard title="Popular Businesses" value={data.popularBusinesses.length} icon="fa-store" colorClass="bg-rose-500" />

                {/* Charts */}
                <DashboardCard title="Visitors (Last 7 Days)" className="md:col-span-2 lg:col-span-4">
                    <VisitsLineChart data={data.dailyStats} />
                </DashboardCard>

                <DashboardCard title="Most Popular Businesses" className="md:col-span-2 lg:col-span-2">
                    <PopularBusinessesBarChart data={data.popularBusinesses} />
                </DashboardCard>

                <DashboardCard title="Recent Activity" className="md:col-span-2 lg:col-span-2">
                    <RecentVisitsTable data={data.recentVisits} />
                </DashboardCard>
            </div>
        );
    };

    return (
        <div className="min-h-screen w-full p-4 sm:p-6 lg:p-8">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-text-main flex items-center gap-3">
                        <i className="fa-solid fa-chart-pie text-primary"></i>
                        Jawala Analytics Dashboard
                    </h1>
                    <p className="text-text-secondary mt-1">Real-time insights and user engagement metrics.</p>
                </div>
                <button
                    onClick={fetchData}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-surface hover:bg-border-color text-text-main font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <i className={`fa-solid fa-arrows-rotate ${isLoading ? 'animate-spin' : ''}`}></i>
                    <span>Refresh</span>
                </button>
            </header>
            <main>
                {isLoading && !data ? (
                    <div className="h-[60vh] flex items-center justify-center">
                        <LoadingSpinner />
                    </div>
                ) : error ? (
                    <div className="bg-rose-900/50 border border-rose-500 text-rose-300 p-4 rounded-lg">
                        <h3 className="font-bold">An Error Occurred</h3>
                        <p>{error}</p>
                    </div>
                ) : (
                    renderDashboard()
                )}
            </main>
        </div>
    );
};

export default App;
