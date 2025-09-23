import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import TeamSetup from "@/pages/team-setup";
import Squad from "@/pages/squad";
import Fixtures from "@/pages/fixtures";
import Ladder from "@/pages/ladder";
import Contracts from "@/pages/contracts";
import Draft from "@/pages/draft";
import Trades from "@/pages/trades";
import Awards from "@/pages/awards";
import Clubs from "@/pages/clubs";
import Injuries from "@/pages/injuries";
import Suspensions from "@/pages/suspensions";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/team-setup" component={TeamSetup} />
      <Route path="/squad" component={Squad} />
      <Route path="/fixtures" component={Fixtures} />
      <Route path="/ladder" component={Ladder} />
      <Route path="/contracts" component={Contracts} />
      <Route path="/draft" component={Draft} />
      <Route path="/trades" component={Trades} />
      <Route path="/awards" component={Awards} />
      <Route path="/clubs" component={Clubs} />
      <Route path="/injuries" component={Injuries} />
      <Route path="/suspensions" component={Suspensions} />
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
