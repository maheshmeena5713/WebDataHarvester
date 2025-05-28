import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface HeaderProps {
  title: string;
  subtitle: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const { data: systemStatus } = useQuery({
    queryKey: ["/api/system/status"],
    refetchInterval: 30000,
  });

  const handleStartScraping = () => {
    // This would trigger a global scraping job or modal
    console.log("Starting scraping...");
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* System Status */}
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full"></div>
            <span className="text-sm text-muted-foreground">System Online</span>
          </div>
          
          {/* Last Update */}
          {systemStatus?.lastUpdate && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>
                Last updated: {new Date(systemStatus.lastUpdate).toLocaleTimeString()}
              </span>
            </div>
          )}
          
          {/* Quick Actions */}
          <Button onClick={handleStartScraping} className="bg-primary hover:bg-primary/90">
            <Play className="w-4 h-4 mr-2" />
            Start Scraping
          </Button>
        </div>
      </div>
    </header>
  );
}
