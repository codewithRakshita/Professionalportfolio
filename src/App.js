import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import Builder from "./Builder";
import Preview from "./Preview";
import Portfolio from "./Portfolio"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="builder" element={<Builder />} />
        <Route path="preview" element={<Preview />} />
        <Route path="portfolio" element={<Portfolio/>}/>
      </Routes>
    </BrowserRouter>
  );
}
