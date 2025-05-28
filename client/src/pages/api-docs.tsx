import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Copy, ExternalLink, Code } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ApiDocs() {
  const { toast } = useToast();

  const apiEndpoints = [
    {
      method: "GET",
      path: "/api/dashboard/stats",
      description: "Get dashboard statistics including total institutions, active jobs, etc.",
      response: {
        totalInstitutions: 6247,
        activeJobs: 23,
        totalExhibitions: 847000,
        errorRate: 2.4
      }
    },
    {
      method: "GET", 
      path: "/api/institutions",
      description: "Get all institutions",
      response: "Array of institution objects"
    },
    {
      method: "POST",
      path: "/api/institutions",
      description: "Create a new institution",
      body: {
        name: "Museum Name",
        website: "https://museum.com",
        location: "City, Country",
        country: "Country"
      }
    },
    {
      method: "GET",
      path: "/api/exhibitions",
      description: "Get all exhibitions",
      params: "?institutionId=123 (optional)",
      response: "Array of exhibition objects"
    },
    {
      method: "POST",
      path: "/api/scraping-jobs",
      description: "Create a new scraping job",
      body: {
        institutionId: 123,
        type: "full",
        scheduledFor: "2024-01-15T10:00:00Z"
      }
    },
    {
      method: "GET",
      path: "/api/scraping-jobs/active",
      description: "Get currently active scraping jobs",
      response: "Array of active job objects"
    },
    {
      method: "POST",
      path: "/api/scraping-jobs/:id/pause",
      description: "Pause a running scraping job",
      response: "Updated job object"
    },
    {
      method: "POST",
      path: "/api/scraping-jobs/:id/resume", 
      description: "Resume a paused scraping job",
      response: "Updated job object"
    },
    {
      method: "GET",
      path: "/api/error-logs",
      description: "Get error logs",
      params: "?institutionId=123 (optional)",
      response: "Array of error log objects"
    },
    {
      method: "PUT",
      path: "/api/error-logs/:id/resolve",
      description: "Mark an error as resolved",
      response: "Updated error log object"
    },
    {
      method: "GET",
      path: "/api/export/exhibitions",
      description: "Export exhibition data",
      params: "?format=csv&startDate=2024-01-01&endDate=2024-12-31",
      response: "CSV or JSON file download"
    }
  ];

  const getMethodBadge = (method: string) => {
    const baseClasses = "status-badge border font-mono";
    
    switch (method) {
      case "GET":
        return `${baseClasses} status-success`;
      case "POST":
        return `${baseClasses} status-info`;
      case "PUT":
        return `${baseClasses} status-warning`;
      case "DELETE":
        return `${baseClasses} status-error`;
      default:
        return `${baseClasses} status-info`;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "API endpoint has been copied to your clipboard.",
    });
  };

  const exampleUsage = `// Example: Fetch dashboard stats
const response = await fetch('/api/dashboard/stats');
const stats = await response.json();

// Example: Create a new institution
const newInstitution = await fetch('/api/institutions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'New Art Museum',
    website: 'https://newmuseum.com',
    location: 'Paris, France',
    country: 'France'
  })
});

// Example: Start a scraping job
const scrapingJob = await fetch('/api/scraping-jobs', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    institutionId: 123,
    type: 'full',
    scheduledFor: new Date().toISOString()
  })
});`;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Header 
          title="API Documentation"
          subtitle="Complete reference for the Art Flâneur scraping API"
        />
        
        <div className="p-6 space-y-6">
          {/* Overview */}
          <Card>
            <CardHeader>
              <CardTitle>API Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                The Art Flâneur API provides programmatic access to all scraping functionality, 
                allowing you to manage institutions, schedule scraping jobs, monitor progress, 
                and access extracted exhibition data.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium text-foreground mb-2">Base URL</h4>
                  <code className="text-sm bg-background px-2 py-1 rounded">
                    {window.location.origin}
                  </code>
                </div>
                
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium text-foreground mb-2">Content Type</h4>
                  <code className="text-sm bg-background px-2 py-1 rounded">
                    application/json
                  </code>
                </div>
                
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium text-foreground mb-2">Authentication</h4>
                  <code className="text-sm bg-background px-2 py-1 rounded">
                    Session-based
                  </code>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* API Endpoints */}
          <Card>
            <CardHeader>
              <CardTitle>API Endpoints</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {apiEndpoints.map((endpoint, index) => (
                <div key={index} className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <Badge className={getMethodBadge(endpoint.method)}>
                        {endpoint.method}
                      </Badge>
                      <code className="text-sm bg-muted px-2 py-1 rounded">
                        {endpoint.path}
                      </code>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(endpoint.path)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3">
                    {endpoint.description}
                  </p>
                  
                  {endpoint.params && (
                    <div className="mb-3">
                      <h5 className="text-sm font-medium text-foreground mb-1">Query Parameters:</h5>
                      <code className="text-xs bg-muted px-2 py-1 rounded block">
                        {endpoint.params}
                      </code>
                    </div>
                  )}
                  
                  {endpoint.body && (
                    <div className="mb-3">
                      <h5 className="text-sm font-medium text-foreground mb-1">Request Body:</h5>
                      <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                        {JSON.stringify(endpoint.body, null, 2)}
                      </pre>
                    </div>
                  )}
                  
                  {endpoint.response && (
                    <div>
                      <h5 className="text-sm font-medium text-foreground mb-1">Response:</h5>
                      <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                        {typeof endpoint.response === 'string' 
                          ? endpoint.response 
                          : JSON.stringify(endpoint.response, null, 2)
                        }
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Example Usage */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Code className="w-5 h-5" />
                <span>Example Usage</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Here are some common usage examples to get you started with the API:
                </p>
                
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 z-10"
                    onClick={() => copyToClipboard(exampleUsage)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <pre className="text-sm bg-muted p-4 rounded overflow-x-auto">
                    {exampleUsage}
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Error Handling */}
          <Card>
            <CardHeader>
              <CardTitle>Error Handling</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                The API uses standard HTTP status codes to indicate the success or failure of requests:
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Badge className="status-badge status-success border">200</Badge>
                  <span className="text-sm">OK - Request successful</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge className="status-badge status-info border">201</Badge>
                  <span className="text-sm">Created - Resource created successfully</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge className="status-badge status-warning border">400</Badge>
                  <span className="text-sm">Bad Request - Invalid request data</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge className="status-badge status-error border">404</Badge>
                  <span className="text-sm">Not Found - Resource not found</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge className="status-badge status-error border">500</Badge>
                  <span className="text-sm">Internal Server Error - Server error occurred</span>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium text-foreground mb-2">Error Response Format:</h4>
                <pre className="text-sm bg-muted p-3 rounded">
{`{
  "error": "Error message describing what went wrong",
  "details": {
    // Additional error details (optional)
  }
}`}
                </pre>
              </div>
            </CardContent>
          </Card>

          {/* Rate Limiting */}
          <Card>
            <CardHeader>
              <CardTitle>Rate Limiting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                To ensure fair usage and system stability, the API implements rate limiting:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium text-foreground mb-2">Standard Endpoints</h4>
                  <p className="text-sm text-muted-foreground">100 requests per minute</p>
                </div>
                
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium text-foreground mb-2">Scraping Operations</h4>
                  <p className="text-sm text-muted-foreground">10 requests per minute</p>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground">
                Rate limit headers are included in all responses:
              </p>
              
              <pre className="text-sm bg-muted p-3 rounded">
{`X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200`}
              </pre>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
