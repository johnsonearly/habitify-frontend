import React from "react";
import ReactDOM from "react-dom/client";
import { MotionConfig } from "framer-motion";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import { Toaster } from "react-hot-toast"
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./api/queryClient";

import { watchPending } from "./hooks/usePendingCheckIns";
import { finishSignOut } from "./store/useAuthStore";
import { watchInstall } from "./utils/install";
import { startPwa } from "./utils/pwa";

import "./index.css";

void finishSignOut();
window.addEventListener("online", () => void finishSignOut());
watchInstall();
watchPending();
void startPwa();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>

    <Toaster 
      position="top-right" 
      reverseOrder={false} 
      toastOptions={{
        style: {
          fontFamily: "sans-serif",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
        },
      }}
    />
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
      </MotionConfig>
    </QueryClientProvider>
  </React.StrictMode>
);