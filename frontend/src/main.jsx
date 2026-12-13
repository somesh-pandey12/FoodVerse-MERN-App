import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import App from "./App.jsx";
import StoreContextProvider from "./context/StoreContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <StoreContextProvider>
        <App />
        <ToastContainer position="top-center" autoClose={2500} hideProgressBar theme="colored" />
      </StoreContextProvider>
    </BrowserRouter>
  </StrictMode>
);
