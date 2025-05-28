import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Eye, Check, AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function ErrorMonitoring() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: errors, isLoading, refetch } = useQuery({
    queryKey: ["/api/error-logs/recent", "10"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const resolveErrorMutation = useMutation({
    mutationFn: (errorId: number) => 
      apiRequest("PUT", `/api/error-logs/${errorId}/resolve`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/error-logs/recent"] });
      toast({
        title: "Error Resolved",
        description: "Error has been marked as resolved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to resolve error. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getErrorBadge = (errorType: string) => {
    const baseClasses = "status-badge border";
    
    switch (errorType.toLowerCase()) {
      case "rate_limit":
      case "rate limit":
        return `${baseClasses} status-error`;
      case "parse_error":
      case "parse error":
        return `${baseClasses} status-warning`;
      case "network":
        return `${baseClasses} status-success`;
      default:
        return `${baseClasses} status-warning`;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "status-badge border";
    
    switch (status.toLowerCase()) {
      case "resolved":
        return `${baseClasses} status-success`;
      case "open":
        return `${baseClasses} status-error`;
      case "retrying":
        return `${baseClasses} status-warning`;
      default:
        return `${baseClasses} status-info`;
    }
  };

  const handleViewDetails = (errorId: number) => {
    // Open error details modal
    console.log("Viewing error details for:", errorId);
  };

  const handleResolveError = (errorId: number) => {
    resolveErrorMutation.mutate(errorId);
  };

  return (
    <Card>
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Recent Errors & Warnings</CardTitle>
          <div className="flex items-center space-x-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
              View All Logs
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Institution
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Error Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><Skeleton className="w-16 h-4" /></td>
                    <td className="px-6 py-4"><Skeleton className="w-24 h-4" /></td>
                    <td className="px-6 py-4"><Skeleton className="w-20 h-6 rounded-full" /></td>
                    <td className="px-6 py-4"><Skeleton className="w-48 h-4" /></td>
                    <td className="px-6 py-4"><Skeleton className="w-16 h-6 rounded-full" /></td>
                    <td className="px-6 py-4"><Skeleton className="w-16 h-4" /></td>
                  </tr>
                ))
              ) : !errors || errors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="text-muted-foreground">
                      <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No recent errors</p>
                    </div>
                  </td>
                </tr>
              ) : (
                errors.map((error: any) => (
                  <tr key={error.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {new Date(error.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                      Institution {error.institutionId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={getErrorBadge(error.errorType)}>
                        {error.errorType.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate">
                      {error.message}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={getStatusBadge(error.status)}>
                        {error.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(error.id)}
                        className="text-primary hover:text-primary/80"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {error.status !== "resolved" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleResolveError(error.id)}
                          disabled={resolveErrorMutation.isPending}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
