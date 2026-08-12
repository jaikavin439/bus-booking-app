import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { BookingFlowProvider } from "./context/BookingFlowContext";
import { ToastProvider } from "./components/ui/Toast";
import { Layout } from "./components/layout/Layout";
import { Spinner } from "./components/ui/primitives";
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
function RequireAuth({ children }) {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading)
        return _jsx("div", { className: "flex justify-center py-24", children: _jsx(Spinner, { size: 26 }) });
    if (!user)
        return _jsx(Navigate, { to: `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`, replace: true });
    return _jsx(_Fragment, { children: children });
}
function AppRoutes() {
    return (_jsx(Routes, { children: _jsxs(Route, { element: _jsx(Layout, {}), children: [_jsx(Route, { index: true, element: _jsx(Home, {}) }), _jsx(Route, { path: "search", element: _jsx(SearchResults, {}) }), _jsx(Route, { path: "bus/:scheduleId", element: _jsx(BusDetails, {}) }), _jsx(Route, { path: "seats/:scheduleId", element: _jsx(SeatSelection, {}) }), _jsx(Route, { path: "passengers", element: _jsx(RequireAuth, { children: _jsx(PassengerDetails, {}) }) }), _jsx(Route, { path: "payment", element: _jsx(RequireAuth, { children: _jsx(Payment, {}) }) }), _jsx(Route, { path: "confirmation/:bookingId", element: _jsx(RequireAuth, { children: _jsx(Confirmation, {}) }) }), _jsx(Route, { path: "my-bookings", element: _jsx(MyBookings, {}) }), _jsx(Route, { path: "login", element: _jsx(Login, {}) }), _jsx(Route, { path: "register", element: _jsx(Register, {}) }), _jsx(Route, { path: "profile", element: _jsx(Profile, {}) }), _jsx(Route, { path: "help", element: _jsx(Help, {}) }), _jsx(Route, { path: "*", element: _jsx(NotFound, {}) })] }) }));
}
export default function App() {
    return (_jsx(BrowserRouter, { children: _jsx(ToastProvider, { children: _jsx(AuthProvider, { children: _jsx(BookingFlowProvider, { children: _jsx(AppRoutes, {}) }) }) }) }));
}
//# sourceMappingURL=App.js.map