import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, CheckCircle, AlertTriangle, RefreshCw } from "lucide-react";

interface Activity {
  id: number;
  type: string;
  title: string;
  message: string;
  timestamp: string;
  status: string;
}

interface RecentActivityProps {
  activities?: Activity[];
  isLoading: boolean;
}

export default function RecentActivity({ activities, isLoading }: RecentActivityProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
      case "success":
      case "resolved":
        return <CheckCircle className="w-4 h-4 text-success" />;
      case "running":
      case "processing":
        return <RefreshCw className="w-4 h-4 text-primary animate-spin" />;
      case "failed":
      case "error":
      case "open":
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-warning" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "status-badge border";
    
    switch (status) {
      case "completed":
      case "success":
      case "resolved":
        return `${baseClasses} status-success`;
      case "running":
      case "processing":
        return `${baseClasses} status-info`;
      case "failed":
      case "error":
      case "open":
        return `${baseClasses} status-error`;
      default:
        return `${baseClasses} status-warning`;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Success";
      case "running":
        return "In Progress";
      case "failed":
        return "Failed";
      case "open":
        return "Open";
      case "resolved":
        return "Resolved";
      default:
        return status;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Recent Scraping Activity</CardTitle>
          <Button variant="ghost" size="sm">
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="w-3/4 h-4" />
                  <Skeleton className="w-1/2 h-3" />
                  <Skeleton className="w-1/4 h-3" />
                </div>
                <Skeleton className="w-16 h-6 rounded-full" />
              </div>
            ))}
          </div>
        ) : !activities || activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <RefreshCw className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors">
                <div className="w-10 h-10 bg-card rounded-lg flex items-center justify-center border">
                  {getStatusIcon(activity.status)}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground mb-1">
                    {activity.title}
                  </p>
                  <p className="text-sm text-muted-foreground mb-1">
                    {activity.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
                <Badge className={getStatusBadge(activity.status)}>
                  {getStatusText(activity.status)}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
