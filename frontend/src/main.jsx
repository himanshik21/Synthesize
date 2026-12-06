import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import App from "./App";
import { ConfirmProvider } from "./components/ui/ConfirmDialog";
import "./index.css";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ConfirmProvider><App /></ConfirmProvider>
      </BrowserRouter>
      <Toaster
        position="top-center" offset={16} gap={8}
        toastOptions={{ unstyled: true, classNames: {
          toast: "flex w-full items-center gap-3 rounded-full bg-ink px-5 py-3.5 text-sm font-semibold text-white shadow-float sm:w-auto",
          success: "[&_[data-icon]]:text-lime", error: "!bg-red-600",
        } }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
