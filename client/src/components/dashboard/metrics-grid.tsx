import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Settings, Download, AlertTriangle, TrendingUp } from "lucide-react";

interface MetricsGridProps {
  stats?: {
    totalInstitutions: number;
    activeJobs: number;
    totalExhibitions: number;
    errorRate: number;
  };
  isLoading: boolean;
}

export default function MetricsGrid({ stats, isLoading }: MetricsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="metrics-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Skeleton className="w-12 h-12 rounded-lg" />
                <Skeleton className="w-16 h-4" />
              </div>
              <Skeleton className="w-16 h-8 mb-2" />
              <Skeleton className="w-24 h-4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="metrics-card">
          <CardContent className="p-6">
            <div className="text-center text-muted-foreground">
              No data available
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const metrics = [
    {
      title: "Total Institutions",
      value: stats.totalInstitutions.toLocaleString(),
      change: "+12 this week",
      changeType: "positive" as const,
      icon: Building2,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      title: "Active Scraping Jobs", 
      value: stats.activeJobs.toString(),
      change: "2 queued",
      changeType: "neutral" as const,
      icon: Settings,
      iconBg: "bg-secondary/10",
      iconColor: "text-secondary",
    },
    {
      title: "Records Extracted",
      value: `${Math.floor(stats.totalExhibitions / 1000)}K`,
      change: "+1.2K today",
      changeType: "positive" as const,
      icon: Download,
      iconBg: "bg-success/10",
      iconColor: "text-success",
    },
    {
      title: "Error Rate",
      value: `${stats.errorRate}%`,
      change: "-0.3% vs yesterday",
      changeType: stats.errorRate > 5 ? "negative" as const : "positive" as const,
      icon: AlertTriangle,
      iconBg: "bg-destructive/10",
      iconColor: "text-destructive",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <Card key={index} className="metrics-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${metric.iconBg} rounded-lg flex items-center justify-center`}>
                <metric.icon className={`w-6 h-6 ${metric.iconColor}`} />
              </div>
              <span className={`text-sm font-medium ${
                metric.changeType === "positive" ? "text-success" :
                metric.changeType === "negative" ? "text-destructive" :
                "text-warning"
              }`}>
                {metric.change}
              </span>
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground mb-1">
                {metric.value}
              </p>
              <p className="text-sm text-muted-foreground">
                {metric.title}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
