import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { Home } from '../pages/public/Home';
import { TourDetail } from '../pages/public/TourDetail';
import { BookingFlow } from '../pages/public/BookingFlow';
import { VehicleBookingFlow } from '../pages/public/VehicleBookingFlow';
import { PublicTicketView } from '../pages/public/PublicTicketView';
import { Login } from '../pages/auth/Login';

import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Dashboard } from '../pages/admin/Dashboard';
import { ToursList } from '../pages/admin/ToursList';
import { TourForm } from '../pages/admin/TourForm';
import { SchedulesList } from '../pages/admin/SchedulesList';
import { ScheduleForm } from '../pages/admin/ScheduleForm';
import { VehiclesList } from '../pages/admin/VehiclesList';
import { SeatMapsList } from '../pages/admin/SeatMapsList';
import { SeatMapForm } from '../pages/admin/SeatMapForm';
import { DriversList } from '../pages/admin/DriversList';
import { BookingsList } from '../pages/admin/BookingsList';
import { BookingDetail } from '../pages/admin/BookingDetail';
import { VehicleBookingsList } from '../pages/admin/VehicleBookingsList';
import { CustomersList } from '../pages/admin/CustomersList';
import { CustomerDetail } from '../pages/admin/CustomerDetail';
import { PaymentsList } from '../pages/admin/PaymentsList';
import { Reports } from '../pages/admin/Reports';
import { Settings } from '../pages/admin/Settings';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Home />} />
      <Route path="/tours/:id" element={<TourDetail />} />
      <Route path="/tours/:id/book" element={<BookingFlow />} />
      <Route path="/vehicles/book" element={<VehicleBookingFlow />} />
      <Route path="/booking/:bookingNumber" element={<PublicTicketView />} />
      <Route path="/auth/login" element={<Login />} />

      {/* Admin Dashboard Routes */}
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tours" element={<ToursList />} />
        <Route path="/tours/create" element={<TourForm />} />
        <Route path="/tours/:id/edit" element={<TourForm />} />
        <Route path="/schedules" element={<SchedulesList />} />
        <Route path="/schedules/create" element={<ScheduleForm />} />
        <Route path="/vehicles" element={<VehiclesList />} />
        <Route path="/seat-maps" element={<SeatMapsList />} />
        <Route path="/seat-maps/create" element={<SeatMapForm />} />
        <Route path="/seat-maps/:id" element={<SeatMapForm />} />
        <Route path="/drivers" element={<DriversList />} />
        <Route path="/bookings" element={<BookingsList />} />
        <Route path="/bookings/:id" element={<BookingDetail />} />
        <Route path="/vehicle-bookings" element={<VehicleBookingsList />} />
        <Route path="/customers" element={<CustomersList />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/payments" element={<PaymentsList />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
