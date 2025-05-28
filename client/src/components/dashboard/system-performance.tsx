import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";

export default function SystemPerformance() {
  // Mock performance data - in real app, this would come from system monitoring API
  const performanceData = {
    cpu: 67,
    memory: 52, // 4.2GB / 8GB
    connections: 42, // 847 active connections
    queueSize: 23,
  };

  return (
    <Card className="h-full">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-lg font-semibold">System Performance</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* CPU Usage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">CPU Usage</span>
            <span className="text-sm text-muted-foreground">{performanceData.cpu}%</span>
          </div>
          <Progress value={performanceData.cpu} className="h-2" />
        </div>

        {/* Memory Usage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Memory Usage</span>
            <span className="text-sm text-muted-foreground">4.2GB / 8GB</span>
          </div>
          <Progress value={performanceData.memory} className="h-2" />
        </div>

        {/* Active Connections */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Active Connections</span>
            <span className="text-sm text-muted-foreground">847</span>
          </div>
          <Progress value={performanceData.connections} className="h-2" />
        </div>

        {/* Queue Status */}
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Queue Status</p>
              <p className="text-xs text-muted-foreground">Jobs pending processing</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-foreground">{performanceData.queueSize}</p>
              <p className="text-xs text-muted-foreground">items</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
