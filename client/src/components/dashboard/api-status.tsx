import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Clock, CheckCircle, FileJson, Calendar } from "lucide-react";

export default function ApiStatus() {
  // Mock API status data - in real app, this would come from monitoring
  const apiEndpoints = [
    { name: "Exhibitions API", responseTime: "45ms", status: "online" },
    { name: "Institutions API", responseTime: "32ms", status: "online" },
    { name: "Images API", responseTime: "156ms", status: "slow" },
  ];

  const quickActions = [
    {
      title: "Export Data (JSON/CSV)",
      description: "Download extracted exhibition data",
      icon: Download,
      action: "exportData",
      color: "text-primary",
      bgColor: "bg-primary/5 hover:bg-primary/10",
    },
    {
      title: "Schedule Scraping Job", 
      description: "Set up automated scraping tasks",
      icon: Clock,
      action: "scheduleJob", 
      color: "text-secondary",
      bgColor: "bg-secondary/5 hover:bg-secondary/10",
    },
    {
      title: "Validate Data Quality",
      description: "Run data integrity checks",
      icon: CheckCircle,
      action: "validateData",
      color: "text-success", 
      bgColor: "bg-success/5 hover:bg-success/10",
    },
  ];

  const handleQuickAction = (action: string) => {
    switch (action) {
      case "exportData":
        // Open export modal or trigger download
        console.log("Opening export dialog...");
        break;
      case "scheduleJob":
        // Open job scheduling modal
        console.log("Opening job scheduler...");
        break;
      case "validateData":
        // Trigger data validation
        console.log("Starting data validation...");
        break;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-lg font-semibold">API Status & Actions</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* API Endpoints Status */}
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-3">API Endpoints</h4>
          <div className="space-y-3">
            {apiEndpoints.map((endpoint, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    endpoint.status === "online" ? "bg-success" :
                    endpoint.status === "slow" ? "bg-warning" :
                    "bg-destructive"
                  }`}></div>
                  <span className="text-sm font-medium text-foreground">
                    {endpoint.name}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {endpoint.responseTime}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h4>
          <div className="space-y-3">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="ghost"
                className={`w-full justify-start p-3 h-auto ${action.bgColor} ${action.color} transition-colors`}
                onClick={() => handleQuickAction(action.action)}
              >
                <div className="flex items-start space-x-3 text-left">
                  <action.icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium mb-1">{action.title}</div>
                    <p className="text-xs opacity-80">{action.description}</p>
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
