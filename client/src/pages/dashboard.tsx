import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import MetricsGrid from "@/components/dashboard/metrics-grid";
import RecentActivity from "@/components/dashboard/recent-activity";
import SystemPerformance from "@/components/dashboard/system-performance";
import TopInstitutions from "@/components/dashboard/top-institutions";
import ApiStatus from "@/components/dashboard/api-status";
import ErrorMonitoring from "@/components/dashboard/error-monitoring";
import { useRealTime } from "@/hooks/use-real-time";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ["/api/dashboard/recent-activity"],
    refetchInterval: 15000, // Refresh every 15 seconds
  });

  // Enable real-time updates
  useRealTime();

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Header 
          title="Dashboard Overview"
          subtitle="Monitor your web scraping operations and data pipeline"
        />
        
        <div className="p-6 space-y-8">
          {/* Key Metrics */}
          <MetricsGrid stats={stats} isLoading={statsLoading} />
          
          {/* Main Dashboard Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activity - Takes 2 columns */}
            <div className="lg:col-span-2">
              <RecentActivity 
                activities={recentActivity} 
                isLoading={activityLoading} 
              />
            </div>
            
            {/* System Performance */}
            <div>
              <SystemPerformance />
            </div>
          </div>
          
          {/* Institution Management and API Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopInstitutions />
            <ApiStatus />
          </div>
          
          {/* Error Monitoring */}
          <ErrorMonitoring />
        </div>
      </main>
    </div>
  );
}
