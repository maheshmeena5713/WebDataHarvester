import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Download, Eye, Check, RefreshCw, AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Logs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [errorTypeFilter, setErrorTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: errorLogs, isLoading, refetch } = useQuery({
    queryKey: ["/api/error-logs"],
    refetchInterval: 30000,
  });

  const { data: institutions } = useQuery({
    queryKey: ["/api/institutions"],
  });

  const resolveErrorMutation = useMutation({
    mutationFn: (errorId: number) => 
      apiRequest("PUT", `/api/error-logs/${errorId}/resolve`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/error-logs"] });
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

  const getInstitutionName = (institutionId: number) => {
    const institution = institutions?.find((inst: any) => inst.id === institutionId);
    return institution?.name || `Institution ${institutionId}`;
  };

  const getErrorTypeBadge = (errorType: string) => {
    const baseClasses = "status-badge border";
    
    switch (errorType.toLowerCase()) {
      case "rate_limit":
      case "rate limit":
        return `${baseClasses} status-error`;
      case "parse_error":
      case "parse error":
        return `${baseClasses} status-warning`;
      case "network":
        return `${baseClasses} status-info`;
      case "validation":
        return `${baseClasses} status-warning`;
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
      case "ignored":
        return `${baseClasses} status-warning`;
      default:
        return `${baseClasses} status-info`;
    }
  };

  const getSeverityBadge = (severity: string) => {
    const baseClasses = "status-badge border";
    
    switch (severity.toLowerCase()) {
      case "critical":
        return `${baseClasses} status-error`;
      case "high":
        return `${baseClasses} status-error`;
      case "medium":
        return `${baseClasses} status-warning`;
      case "low":
        return `${baseClasses} status-info`;
      default:
        return `${baseClasses} status-info`;
    }
  };

  const filteredErrors = errorLogs?.filter((error: any) => {
    const matchesSearch = error.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getInstitutionName(error.institutionId).toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesErrorType = errorTypeFilter === "all" || error.errorType === errorTypeFilter;
    const matchesStatus = statusFilter === "all" || error.status === statusFilter;
    const matchesSeverity = severityFilter === "all" || error.severity === severityFilter;
    
    return matchesSearch && matchesErrorType && matchesStatus && matchesSeverity;
  }) || [];

  const handleViewDetails = (errorId: number) => {
    console.log("Viewing details for error:", errorId);
  };

  const handleResolveError = (errorId: number) => {
    resolveErrorMutation.mutate(errorId);
  };

  const handleExportLogs = () => {
    console.log("Exporting error logs...");
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Header 
          title="Error Logs & Monitoring"
          subtitle="Track and resolve scraping errors and system issues"
        />
        
        <div className="p-6 space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search error messages..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={errorTypeFilter} onValueChange={setErrorTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Error Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="rate_limit">Rate Limit</SelectItem>
                    <SelectItem value="parse_error">Parse Error</SelectItem>
                    <SelectItem value="network">Network</SelectItem>
                    <SelectItem value="validation">Validation</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="ignored">Ignored</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severity</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => refetch()}
                    disabled={isLoading}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                    Refresh
                  </Button>
                  <Button variant="outline" onClick={handleExportLogs}>
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Summary */}
          <div className="text-sm text-muted-foreground">
            Showing {filteredErrors.length} of {errorLogs?.length || 0} error logs
          </div>

          {/* Error Logs Table */}
          <Card>
            <CardHeader className="border-b border-border">
              <CardTitle>Error Logs</CardTitle>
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
                        Severity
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
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i}>
                          <td className="px-6 py-4"><Skeleton className="w-20 h-4" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-32 h-4" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-24 h-6 rounded-full" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-16 h-6 rounded-full" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-48 h-4" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-20 h-6 rounded-full" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-24 h-4" /></td>
                        </tr>
                      ))
                    ) : filteredErrors.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center">
                          <div className="text-muted-foreground">
                            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p>
                              {searchTerm || errorTypeFilter !== "all" || statusFilter !== "all" || severityFilter !== "all"
                                ? "No errors found matching your criteria"
                                : "No error logs found"
                              }
                            </p>
                            <p className="text-sm mt-1">
                              {searchTerm || errorTypeFilter !== "all" || statusFilter !== "all" || severityFilter !== "all"
                                ? "Try adjusting your search or filter criteria"
                                : "Your system is running smoothly!"
                              }
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredErrors.map((error: any) => (
                        <tr key={error.id} className="hover:bg-muted/50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                            {new Date(error.createdAt).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                            {getInstitutionName(error.institutionId)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge className={getErrorTypeBadge(error.errorType)}>
                              {error.errorType.replace("_", " ")}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge className={getSeverityBadge(error.severity)}>
                              {error.severity}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs">
                            <div className="truncate" title={error.message}>
                              {error.message}
                            </div>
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
                            {error.status === "open" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleResolveError(error.id)}
                                disabled={resolveErrorMutation.isPending}
                                className="text-success hover:text-success/80"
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
        </div>
      </main>
    </div>
  );
}
