import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import ScheduleJobModal from "@/components/modals/schedule-job-modal";
import { Plus, Search, Play, Pause, Square, Eye, Filter, Download } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Scrapers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: scrapingJobs, isLoading } = useQuery({
    queryKey: ["/api/scraping-jobs"],
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
  });

  const { data: institutions } = useQuery({
    queryKey: ["/api/institutions"],
  });

  const pauseJobMutation = useMutation({
    mutationFn: (jobId: number) => apiRequest("POST", `/api/scraping-jobs/${jobId}/pause`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scraping-jobs"] });
      toast({
        title: "Job Paused",
        description: "Scraping job has been paused successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to pause scraping job.",
        variant: "destructive",
      });
    },
  });

  const resumeJobMutation = useMutation({
    mutationFn: (jobId: number) => apiRequest("POST", `/api/scraping-jobs/${jobId}/resume`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scraping-jobs"] });
      toast({
        title: "Job Resumed",
        description: "Scraping job has been resumed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to resume scraping job.",
        variant: "destructive",
      });
    },
  });

  const stopJobMutation = useMutation({
    mutationFn: (jobId: number) => apiRequest("POST", `/api/scraping-jobs/${jobId}/stop`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scraping-jobs"] });
      toast({
        title: "Job Stopped",
        description: "Scraping job has been stopped.",
        variant: "destructive",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to stop scraping job.",
        variant: "destructive",
      });
    },
  });

  const getInstitutionName = (institutionId: number) => {
    const institution = institutions?.find((inst: any) => inst.id === institutionId);
    return institution?.name || `Institution ${institutionId}`;
  };

  const getInstitutionUrl = (institutionId: number) => {
    const institution = institutions?.find((inst: any) => inst.id === institutionId);
    return institution?.website || "";
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "status-badge border";
    
    switch (status) {
      case "running":
        return `${baseClasses} status-success`;
      case "completed":
        return `${baseClasses} status-success`;
      case "pending":
        return `${baseClasses} status-info`;
      case "paused":
        return `${baseClasses} status-warning`;
      case "failed":
        return `${baseClasses} status-error`;
      default:
        return `${baseClasses} status-info`;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "running":
        return "Running";
      case "completed":
        return "Completed";
      case "pending":
        return "Pending";
      case "paused":
        return "Paused";
      case "failed":
        return "Failed";
      default:
        return status;
    }
  };

  const filteredJobs = scrapingJobs?.filter((job: any) => {
    const institutionName = getInstitutionName(job.institutionId);
    return institutionName.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  const handleViewDetails = (jobId: number) => {
    console.log("Viewing details for job:", jobId);
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Header 
          title="Scraping Jobs"
          subtitle="Monitor and manage your web scraping operations"
        />
        
        <div className="p-6 space-y-6">
          {/* Header Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search scraping jobs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
            
            <Button onClick={() => setIsScheduleModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Schedule Job
            </Button>
          </div>

          {/* Scraping Jobs Table */}
          <Card>
            <CardHeader className="border-b border-border">
              <CardTitle>Active Scrapers</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Institution
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Progress
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Last Run
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Found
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
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              <Skeleton className="w-10 h-10 rounded-full" />
                              <div className="space-y-1">
                                <Skeleton className="w-32 h-4" />
                                <Skeleton className="w-24 h-3" />
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4"><Skeleton className="w-20 h-6 rounded-full" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-32 h-4" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-16 h-4" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-20 h-4" /></td>
                          <td className="px-6 py-4"><Skeleton className="w-24 h-4" /></td>
                        </tr>
                      ))
                    ) : filteredJobs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center">
                          <div className="text-muted-foreground">
                            <Play className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p>No scraping jobs found</p>
                            <p className="text-sm mt-1">
                              {searchTerm ? "Try adjusting your search terms" : "Schedule your first scraping job to get started"}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredJobs.map((job: any) => (
                        <tr key={job.id} className="hover:bg-muted/50">
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                                <span className="text-white text-sm font-medium">
                                  {getInstitutionName(job.institutionId).charAt(0)}
                                </span>
                              </div>
                              <div>
                                <div className="text-sm font-medium text-foreground">
                                  {getInstitutionName(job.institutionId)}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {getInstitutionUrl(job.institutionId)}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <Badge className={getStatusBadge(job.status)}>
                              {getStatusText(job.status)}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <div className="w-full">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-muted-foreground">
                                  {job.progress || 0}%
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {job.processedPages || 0}/{job.totalPages || 0} pages
                                </span>
                              </div>
                              <Progress value={job.progress || 0} className="h-2" />
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">
                            {job.startedAt ? new Date(job.startedAt).toLocaleString() : "Never"}
                          </td>
                          <td className="px-6 py-4 text-sm text-foreground">
                            {job.foundExhibitions || 0} exhibitions
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleViewDetails(job.id)}
                                className="text-primary hover:text-primary/80"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              {job.status === "running" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => pauseJobMutation.mutate(job.id)}
                                  disabled={pauseJobMutation.isPending}
                                  className="text-warning hover:text-warning/80"
                                >
                                  <Pause className="w-4 h-4" />
                                </Button>
                              )}
                              {job.status === "paused" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => resumeJobMutation.mutate(job.id)}
                                  disabled={resumeJobMutation.isPending}
                                  className="text-success hover:text-success/80"
                                >
                                  <Play className="w-4 h-4" />
                                </Button>
                              )}
                              {(job.status === "running" || job.status === "paused") && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => stopJobMutation.mutate(job.id)}
                                  disabled={stopJobMutation.isPending}
                                  className="text-destructive hover:text-destructive/80"
                                >
                                  <Square className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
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

        <ScheduleJobModal 
          isOpen={isScheduleModalOpen}
          onClose={() => setIsScheduleModalOpen(false)}
        />
      </main>
    </div>
  );
}
