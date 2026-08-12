import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { BookingFlowProvider } from "./context/BookingFlowContext";
import { ToastProvider } from "./components/ui/Toast";
import { Layout } from "./components/layout/Layout";
import { Spinner } from "./components/ui/primitives";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import SearchResults from "./pages/SearchResults";
import BusDetails from "./pages/BusDetails";
import SeatSelection from "./pages/SeatSelection";
import PassengerDetails from "./pages/PassengerDetails";
import Payment from "./pages/Payment";
import Confirmation from "./pages/Confirmation";
import MyBookings from "./pages/MyBookings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Help from "./pages/Help";
import NotFound from "./pages/NotFound";

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="flex justify-center py-24"><Spinner size={26} /></div>;
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="bus/:scheduleId" element={<BusDetails />} />
        <Route path="seats/:scheduleId" element={<SeatSelection />} />
        <Route path="passengers" element={<RequireAuth><PassengerDetails /></RequireAuth>} />
        <Route path="payment" element={<RequireAuth><Payment /></RequireAuth>} />
        <Route path="confirmation/:bookingId" element={<RequireAuth><Confirmation /></RequireAuth>} />
        <Route path="my-bookings" element={<MyBookings />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="profile" element={<Profile />} />
        <Route path="help" element={<Help />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <BookingFlowProvider>
            <AppRoutes />
          </BookingFlowProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
