import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Institutions from "@/pages/institutions";
import Scrapers from "@/pages/scrapers";
import Exhibitions from "@/pages/exhibitions";
import Logs from "@/pages/logs";
import Settings from "@/pages/settings";
import ApiDocs from "@/pages/api-docs";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/institutions" component={Institutions} />
      <Route path="/scrapers" component={Scrapers} />
      <Route path="/exhibitions" component={Exhibitions} />
      <Route path="/logs" component={Logs} />
      <Route path="/settings" component={Settings} />
      <Route path="/api-docs" component={ApiDocs} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
