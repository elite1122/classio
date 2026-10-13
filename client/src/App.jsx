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
import DailySheetsOcrPage from './pages/DailySheetsOcrPage';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/common/ProtectedRoute';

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

        {/* Staff & Administration Modules (Protected with RBAC) */}
        {/* Cashier & Owner Access */}
        <Route
          path="/pos"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier']}>
              <PosPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pos/closing"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier']}>
              <DailyClosingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier']}>
              <AdminOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier']}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/inventory"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier']}>
              <InventoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bazar"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier']}>
              <BazarPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/suppliers"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier']}>
              <SuppliersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/daily-sheets"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier', 'Kitchen']}>
              <DailySheetsOcrPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/daily-sheets"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier', 'Kitchen']}>
              <DailySheetsOcrPage />
            </ProtectedRoute>
          }
        />

        {/* Kitchen KDS Access (Owner, Cashier, Kitchen) */}
        <Route
          path="/kitchen"
          element={
            <ProtectedRoute allowedRoles={['Owner', 'Cashier', 'Kitchen']}>
              <KitchenPage />
            </ProtectedRoute>
          }
        />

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
