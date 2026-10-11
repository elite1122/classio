import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CustomerLayout from './layouts/CustomerLayout';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import PosPage from './pages/PosPage';
import KitchenPage from './pages/KitchenPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import InventoryPage from './pages/InventoryPage';
import BazarPage from './pages/BazarPage';
import SuppliersPage from './pages/SuppliersPage';
import DailyClosingPage from './pages/DailyClosingPage';
import ReportsPage from './pages/ReportsPage';
import LoginPage from './pages/LoginPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Customer Ordering Portal & Auth */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order/:token" element={<OrderTrackingPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<LoginPage initialMode="register" />} />
        </Route>

        {/* Staff & Administration Modules */}
        <Route path="/pos" element={<PosPage />} />
        <Route path="/pos/closing" element={<DailyClosingPage />} />
        <Route path="/admin" element={<AdminOrdersPage />} />
        <Route path="/admin/reports" element={<ReportsPage />} />
        <Route path="/admin/inventory" element={<InventoryPage />} />
        <Route path="/admin/bazar" element={<BazarPage />} />
        <Route path="/admin/suppliers" element={<SuppliersPage />} />
        <Route path="/kitchen" element={<KitchenPage />} />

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
