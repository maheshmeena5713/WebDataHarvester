import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function useRealTime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Set up real-time updates using polling or WebSocket
    const intervals: NodeJS.Timeout[] = [];

    // Dashboard stats - refresh every 30 seconds
    intervals.push(
      setInterval(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      }, 30000)
    );

    // Recent activity - refresh every 15 seconds
    intervals.push(
      setInterval(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/recent-activity"] });
      }, 15000)
    );

    // Active scraping jobs - refresh every 10 seconds
    intervals.push(
      setInterval(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/scraping-jobs/active"] });
      }, 10000)
    );

    // Error logs - refresh every 30 seconds
    intervals.push(
      setInterval(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/error-logs/recent"] });
      }, 30000)
    );

    // System status - refresh every 30 seconds
    intervals.push(
      setInterval(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/system/status"] });
      }, 30000)
    );

    // Cleanup intervals on unmount
    return () => {
      intervals.forEach(interval => clearInterval(interval));
    };
  }, [queryClient]);

  // Could also implement WebSocket connection here for true real-time updates
  useEffect(() => {
    // Example WebSocket implementation (commented out for now)
    /*
    const wsUrl = `ws://${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      switch (message.type) {
        case "job_update":
          queryClient.invalidateQueries({ queryKey: ["/api/scraping-jobs"] });
          break;
        case "error_log":
          queryClient.invalidateQueries({ queryKey: ["/api/error-logs"] });
          break;
        case "stats_update":
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
          break;
      }
    };

    return () => {
      ws.close();
    };
    */
  }, [queryClient]);
}
