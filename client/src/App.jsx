// client/src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import VisitorForm from "./components/VisitorForm";
import SecurityDashboard from "./components/SecurityDashboard";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<VisitorForm />} />
        <Route path="/dashboard" element={<SecurityDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
