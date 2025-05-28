import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Building2 } from "lucide-react";

export default function TopInstitutions() {
  const { data: institutions, isLoading } = useQuery({
    queryKey: ["/api/institutions/top", "4"],
    refetchInterval: 60000, // Refresh every minute
  });

  const getInstitutionIcon = (index: number) => {
    const colors = [
      "from-blue-500 to-purple-600",
      "from-green-500 to-teal-600", 
      "from-red-500 to-pink-600",
      "from-yellow-500 to-orange-600"
    ];
    return colors[index % colors.length];
  };

  return (
    <Card className="h-full">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Top Performing Institutions</CardTitle>
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
            Manage All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div className="space-y-1">
                    <Skeleton className="w-32 h-4" />
                    <Skeleton className="w-20 h-3" />
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <Skeleton className="w-12 h-4" />
                  <Skeleton className="w-16 h-3" />
                </div>
              </div>
            ))}
          </div>
        ) : !institutions || institutions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No institutions found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {institutions.map((institution: any, index: number) => (
              <div 
                key={institution.id} 
                className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg cursor-pointer transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${getInstitutionIcon(index)} rounded-lg flex items-center justify-center`}>
                    <Building2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{institution.name}</p>
                    <p className="text-sm text-muted-foreground">{institution.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">
                    {institution.totalExhibitions?.toLocaleString() || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">records</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
