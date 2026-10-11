import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CustomerLayout from './layouts/CustomerLayout';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import PosPlaceholderPage from './pages/PosPlaceholderPage';
import KitchenPlaceholderPage from './pages/KitchenPlaceholderPage';
import AdminPlaceholderPage from './pages/AdminPlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Customer Ordering Portal */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order/:token" element={<OrderTrackingPage />} />
        </Route>

        {/* Staff & Administration Route Placeholders */}
        <Route path="/pos/*" element={<PosPlaceholderPage />} />
        <Route path="/kitchen/*" element={<KitchenPlaceholderPage />} />
        <Route path="/admin/*" element={<AdminPlaceholderPage />} />

        {/* 404 Catch All */}
        <Route
          path="*"
          element={
            <div className="min-h-screen bg-surface-pitch text-white flex flex-col items-center justify-center p-4 text-center">
              <h1 className="text-4xl font-extrabold text-brand-primary-500 mb-2">404</h1>
              <p className="text-zinc-400 text-sm mb-6">Page not found</p>
              <a href="/" className="px-5 py-2.5 rounded-xl bg-brand-primary-500 text-black font-bold text-xs">
                Back to Home
              </a>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
