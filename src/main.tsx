import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import {Toaster} from "react-hot-toast"

import "./index.css";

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
    <RouterProvider router={router} />
  </React.StrictMode>
);