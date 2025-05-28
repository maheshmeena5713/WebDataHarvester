import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Save, RefreshCw, Database, Shield, Bell, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // System Settings State
  const [systemSettings, setSystemSettings] = useState({
    maxConcurrentJobs: 5,
    defaultRetryAttempts: 3,
    requestTimeout: 30,
    rateLimitDelay: 1000,
    enableAutoRetry: true,
    enableNotifications: true,
    enableDetailedLogging: true,
  });

  // Scraping Settings State
  const [scrapingSettings, setScrapingSettings] = useState({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
    respectRobotsTxt: true,
    enableImageScraping: true,
    maxImagesPerExhibition: 10,
    imageQualityThreshold: "medium",
  });

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    webhookUrl: "",
    notifyOnSuccess: false,
    notifyOnError: true,
    notifyOnCompletion: true,
    dailyReports: true,
  });

  // Data Retention Settings State
  const [dataSettings, setDataSettings] = useState({
    retainErrorLogs: 90,
    retainCompletedJobs: 30,
    autoCleanup: true,
    backupFrequency: "daily",
    compressionEnabled: true,
  });

  const saveSettingsMutation = useMutation({
    mutationFn: async (settings: any) => {
      // In a real app, this would save to backend
      console.log("Saving settings:", settings);
      return Promise.resolve();
    },
    onSuccess: () => {
      toast({
        title: "Settings Saved",
        description: "Your settings have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveSettings = () => {
    const allSettings = {
      system: systemSettings,
      scraping: scrapingSettings,
      notifications: notificationSettings,
      data: dataSettings,
    };
    saveSettingsMutation.mutate(allSettings);
  };

  const handleTestConnection = () => {
    toast({
      title: "Testing Connection",
      description: "Database connection test initiated...",
    });
    // Simulate connection test
    setTimeout(() => {
      toast({
        title: "Connection Test",
        description: "Database connection successful!",
      });
    }, 2000);
  };

  const handleClearCache = () => {
    queryClient.clear();
    toast({
      title: "Cache Cleared",
      description: "Application cache has been cleared successfully.",
    });
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Header 
          title="System Settings"
          subtitle="Configure scraping parameters and system preferences"
        />
        
        <div className="p-6 space-y-6">
          {/* System Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <RefreshCw className="w-5 h-5" />
                <span>System Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="maxJobs">Maximum Concurrent Jobs</Label>
                  <Input
                    id="maxJobs"
                    type="number"
                    value={systemSettings.maxConcurrentJobs}
                    onChange={(e) => setSystemSettings(prev => ({
                      ...prev,
                      maxConcurrentJobs: parseInt(e.target.value)
                    }))}
                    min="1"
                    max="20"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="retryAttempts">Default Retry Attempts</Label>
                  <Input
                    id="retryAttempts"
                    type="number"
                    value={systemSettings.defaultRetryAttempts}
                    onChange={(e) => setSystemSettings(prev => ({
                      ...prev,
                      defaultRetryAttempts: parseInt(e.target.value)
                    }))}
                    min="0"
                    max="10"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="timeout">Request Timeout (seconds)</Label>
                  <Input
                    id="timeout"
                    type="number"
                    value={systemSettings.requestTimeout}
                    onChange={(e) => setSystemSettings(prev => ({
                      ...prev,
                      requestTimeout: parseInt(e.target.value)
                    }))}
                    min="5"
                    max="120"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="rateLimit">Rate Limit Delay (ms)</Label>
                  <Input
                    id="rateLimit"
                    type="number"
                    value={systemSettings.rateLimitDelay}
                    onChange={(e) => setSystemSettings(prev => ({
                      ...prev,
                      rateLimitDelay: parseInt(e.target.value)
                    }))}
                    min="100"
                    max="10000"
                  />
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Auto-Retry</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically retry failed scraping attempts
                    </p>
                  </div>
                  <Switch
                    checked={systemSettings.enableAutoRetry}
                    onCheckedChange={(checked) => setSystemSettings(prev => ({
                      ...prev,
                      enableAutoRetry: checked
                    }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Detailed Logging</Label>
                    <p className="text-sm text-muted-foreground">
                      Log detailed information about scraping operations
                    </p>
                  </div>
                  <Switch
                    checked={systemSettings.enableDetailedLogging}
                    onCheckedChange={(checked) => setSystemSettings(prev => ({
                      ...prev,
                      enableDetailedLogging: checked
                    }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Scraping Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="w-5 h-5" />
                <span>Scraping Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="userAgent">User Agent String</Label>
                <Textarea
                  id="userAgent"
                  value={scrapingSettings.userAgent}
                  onChange={(e) => setScrapingSettings(prev => ({
                    ...prev,
                    userAgent: e.target.value
                  }))}
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="maxImages">Max Images per Exhibition</Label>
                  <Input
                    id="maxImages"
                    type="number"
                    value={scrapingSettings.maxImagesPerExhibition}
                    onChange={(e) => setScrapingSettings(prev => ({
                      ...prev,
                      maxImagesPerExhibition: parseInt(e.target.value)
                    }))}
                    min="0"
                    max="50"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="imageQuality">Image Quality Threshold</Label>
                  <Select
                    value={scrapingSettings.imageQualityThreshold}
                    onValueChange={(value) => setScrapingSettings(prev => ({
                      ...prev,
                      imageQualityThreshold: value
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (&gt;100KB)</SelectItem>
                      <SelectItem value="medium">Medium (&gt;500KB)</SelectItem>
                      <SelectItem value="high">High (&gt;1MB)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Respect robots.txt</Label>
                    <p className="text-sm text-muted-foreground">
                      Follow website robots.txt directives
                    </p>
                  </div>
                  <Switch
                    checked={scrapingSettings.respectRobotsTxt}
                    onCheckedChange={(checked) => setScrapingSettings(prev => ({
                      ...prev,
                      respectRobotsTxt: checked
                    }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Image Scraping</Label>
                    <p className="text-sm text-muted-foreground">
                      Download and store exhibition images
                    </p>
                  </div>
                  <Switch
                    checked={scrapingSettings.enableImageScraping}
                    onCheckedChange={(checked) => setScrapingSettings(prev => ({
                      ...prev,
                      enableImageScraping: checked
                    }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="w-5 h-5" />
                <span>Notification Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="webhookUrl">Webhook URL (optional)</Label>
                <Input
                  id="webhookUrl"
                  type="url"
                  value={notificationSettings.webhookUrl}
                  onChange={(e) => setNotificationSettings(prev => ({
                    ...prev,
                    webhookUrl: e.target.value
                  }))}
                  placeholder="https://your-webhook-url.com/notifications"
                />
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Send notifications via email
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.emailNotifications}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({
                      ...prev,
                      emailNotifications: checked
                    }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Notify on Success</Label>
                    <p className="text-sm text-muted-foreground">
                      Send notifications when jobs complete successfully
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.notifyOnSuccess}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({
                      ...prev,
                      notifyOnSuccess: checked
                    }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Notify on Error</Label>
                    <p className="text-sm text-muted-foreground">
                      Send notifications when errors occur
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.notifyOnError}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({
                      ...prev,
                      notifyOnError: checked
                    }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Daily Reports</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive daily summary reports
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.dailyReports}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({
                      ...prev,
                      dailyReports: checked
                    }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="w-5 h-5" />
                <span>Data Management</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="retainErrors">Retain Error Logs (days)</Label>
                  <Input
                    id="retainErrors"
                    type="number"
                    value={dataSettings.retainErrorLogs}
                    onChange={(e) => setDataSettings(prev => ({
                      ...prev,
                      retainErrorLogs: parseInt(e.target.value)
                    }))}
                    min="1"
                    max="365"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="retainJobs">Retain Completed Jobs (days)</Label>
                  <Input
                    id="retainJobs"
                    type="number"
                    value={dataSettings.retainCompletedJobs}
                    onChange={(e) => setDataSettings(prev => ({
                      ...prev,
                      retainCompletedJobs: parseInt(e.target.value)
                    }))}
                    min="1"
                    max="365"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="backupFrequency">Backup Frequency</Label>
                <Select
                  value={dataSettings.backupFrequency}
                  onValueChange={(value) => setDataSettings(prev => ({
                    ...prev,
                    backupFrequency: value
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto Cleanup</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically remove old data based on retention settings
                    </p>
                  </div>
                  <Switch
                    checked={dataSettings.autoCleanup}
                    onCheckedChange={(checked) => setDataSettings(prev => ({
                      ...prev,
                      autoCleanup: checked
                    }))}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Compression</Label>
                    <p className="text-sm text-muted-foreground">
                      Compress stored data to save space
                    </p>
                  </div>
                  <Switch
                    checked={dataSettings.compressionEnabled}
                    onCheckedChange={(checked) => setDataSettings(prev => ({
                      ...prev,
                      compressionEnabled: checked
                    }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Card>
            <CardHeader>
              <CardTitle>System Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={handleSaveSettings}
                  disabled={saveSettingsMutation.isPending}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Settings
                </Button>
                
                <Button variant="outline" onClick={handleTestConnection}>
                  <Database className="w-4 h-4 mr-2" />
                  Test Database Connection
                </Button>
                
                <Button variant="outline" onClick={handleClearCache}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Clear Cache
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
