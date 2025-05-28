import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Download, Eye, Calendar, MapPin, ExternalLink, Image } from "lucide-react";

export default function Exhibitions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [institutionFilter, setInstitutionFilter] = useState("all");

  const { data: exhibitions, isLoading } = useQuery({
    queryKey: ["/api/exhibitions"],
    refetchInterval: 30000,
  });

  const { data: institutions } = useQuery({
    queryKey: ["/api/institutions"],
  });

  const getInstitutionName = (institutionId: number) => {
    const institution = institutions?.find((inst: any) => inst.id === institutionId);
    return institution?.name || `Institution ${institutionId}`;
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "status-badge border";
    
    switch (status) {
      case "active":
        return `${baseClasses} status-success`;
      case "upcoming":
        return `${baseClasses} status-info`;
      case "ended":
        return `${baseClasses} status-warning`;
      default:
        return `${baseClasses} status-info`;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Active";
      case "upcoming":
        return "Upcoming";
      case "ended":
        return "Ended";
      default:
        return status;
    }
  };

  const filteredExhibitions = exhibitions?.filter((exhibition: any) => {
    const matchesSearch = exhibition.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exhibition.artist?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getInstitutionName(exhibition.institutionId).toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || exhibition.status === statusFilter;
    const matchesInstitution = institutionFilter === "all" || exhibition.institutionId.toString() === institutionFilter;
    
    return matchesSearch && matchesStatus && matchesInstitution;
  }) || [];

  const handleExportData = () => {
    const url = "/api/export/exhibitions?format=csv";
    window.open(url, "_blank");
  };

  const handleViewDetails = (exhibitionId: number) => {
    console.log("Viewing details for exhibition:", exhibitionId);
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Header 
          title="Exhibition Data"
          subtitle="Browse and manage extracted exhibition information"
        />
        
        <div className="p-6 space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search exhibitions, artists, or institutions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="ended">Ended</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={institutionFilter} onValueChange={setInstitutionFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Institution" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Institutions</SelectItem>
                    {institutions?.map((institution: any) => (
                      <SelectItem key={institution.id} value={institution.id.toString()}>
                        {institution.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button variant="outline" onClick={handleExportData}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results Summary */}
          <div className="text-sm text-muted-foreground">
            Showing {filteredExhibitions.length} of {exhibitions?.length || 0} exhibitions
          </div>

          {/* Exhibitions Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="w-full h-4 mb-2" />
                    <Skeleton className="w-3/4 h-3" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Skeleton className="w-full h-3" />
                      <Skeleton className="w-full h-3" />
                      <Skeleton className="w-1/2 h-3" />
                      <div className="flex justify-between pt-2">
                        <Skeleton className="w-16 h-6 rounded-full" />
                        <Skeleton className="w-20 h-8" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredExhibitions.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Image className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  {searchTerm || statusFilter !== "all" || institutionFilter !== "all" 
                    ? "No exhibitions found" 
                    : "No exhibitions yet"
                  }
                </h3>
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== "all" || institutionFilter !== "all"
                    ? "Try adjusting your search or filter criteria"
                    : "Start scraping institutions to see exhibition data here"
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExhibitions.map((exhibition: any) => (
                <Card key={exhibition.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold mb-1 line-clamp-2">
                          {exhibition.title}
                        </CardTitle>
                        {exhibition.artist && (
                          <p className="text-sm text-muted-foreground mb-2">
                            by {exhibition.artist}
                          </p>
                        )}
                      </div>
                      <Badge className={getStatusBadge(exhibition.status)}>
                        {getStatusText(exhibition.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{getInstitutionName(exhibition.institutionId)}</span>
                      </div>
                      
                      {(exhibition.startDate || exhibition.endDate) && (
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {exhibition.startDate && new Date(exhibition.startDate).toLocaleDateString()}
                            {exhibition.startDate && exhibition.endDate && " - "}
                            {exhibition.endDate && new Date(exhibition.endDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}

                      {exhibition.description && (
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {exhibition.description}
                        </p>
                      )}

                      {exhibition.imageUrls && exhibition.imageUrls.length > 0 && (
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <Image className="w-4 h-4" />
                          <span>{exhibition.imageUrls.length} images</span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <span className="text-xs text-muted-foreground">
                          Added {new Date(exhibition.extractedAt).toLocaleDateString()}
                        </span>
                        <div className="flex space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleViewDetails(exhibition.id)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          {exhibition.url && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => window.open(exhibition.url, "_blank")}
                              className="text-primary hover:text-primary/80"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
