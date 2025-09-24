import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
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
  // Click tracker debug functionality
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // Only track interactive elements
      const interactiveElements = ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'];
      const isInteractive = interactiveElements.includes(target.tagName) || 
                           target.getAttribute('role') === 'button' ||
                           target.classList.contains('cursor-pointer') ||
                           target.onclick !== null;
      
      if (isInteractive || target.closest('button, a, [role="button"], .cursor-pointer')) {
        const clickedElement = target.closest('button, a, [role="button"], .cursor-pointer') || target;
        
        console.log('🖱️ CLICK TRACKER DEBUG:', {
          elementType: clickedElement.tagName,
          textContent: clickedElement.textContent?.trim() || '[No text]',
          dataTestId: clickedElement.getAttribute('data-testid') || '[No test-id]',
          className: clickedElement.className || '[No classes]',
          id: clickedElement.id || '[No ID]',
          ariaLabel: clickedElement.getAttribute('aria-label') || '[No aria-label]',
          href: clickedElement.getAttribute('href') || '[No href]',
          type: clickedElement.getAttribute('type') || '[No type]',
          timestamp: new Date().toISOString(),
          element: clickedElement
        });
      }
    };

    document.addEventListener('click', handleClick, true);
    
    return () => {
      document.removeEventListener('click', handleClick, true);
    };
  }, []);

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
