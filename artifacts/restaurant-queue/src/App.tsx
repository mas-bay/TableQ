import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/layout/Navbar";
import Home from "@/pages/home";
import AdminDashboard from "@/pages/admin";
import DisplayMode from "@/pages/display";
import NotFound from "@/pages/not-found";
import { useRealtimeEvents } from "@/hooks/use-sse";

const queryClient = new QueryClient();

// Global wrapper to start SSE connection
function AppWrapper({ children }: { children: React.ReactNode }) {
  useRealtimeEvents(); // Keeps caches fresh based on SSE events
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/display" component={DisplayMode} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppWrapper>
            <Switch>
              <Route path="/display">
                {/* Display mode has no navbar */}
                <DisplayMode />
              </Route>
              <Route path="*">
                {/* Everything else gets the navbar */}
                <div className="relative min-h-screen flex flex-col">
                  <Navbar />
                  <main className="flex-1">
                    <Router />
                  </main>
                </div>
              </Route>
            </Switch>
          </AppWrapper>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
