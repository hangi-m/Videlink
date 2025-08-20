import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import EventDetail from "@/pages/event-detail";
import ItineraryDetail from "@/pages/itinerary-detail";
import Onboarding from "@/pages/onboarding";
import SettingsInterests from "@/pages/settings-interests";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/event/:id" component={EventDetail} />
      <Route path="/itinerary/:id" component={ItineraryDetail} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/settings/interests" component={SettingsInterests} />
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
