import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CardFlowProvider } from "@/contexts/CardFlowContext";
import { BottomNav, TopNav } from "@/components/BottomNav";
import Index from "./pages/Index.tsx";
import Capture from "./pages/Capture.tsx";
import Focus from "./pages/Focus.tsx";
import Completed from "./pages/Completed.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <CardFlowProvider>
        <BrowserRouter>
          <TopNav />
          <main className="min-h-screen">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/capture" element={<Capture />} />
              <Route path="/focus" element={<Focus />} />
              <Route path="/completed" element={<Completed />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <BottomNav />
        </BrowserRouter>
      </CardFlowProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
