import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/landing/LandingPage";
import LoginChoice from "./pages/login/LoginChoice";

import RegisterChoice from "./pages/register/RegisterChoice";
import BrideRegister from "./pages/register/BrideRegister";
import CompanyRegister from "./pages/register/CompanyRegister";

import CompanyDashboard from "./pages/company/CompanyDashboard";
import AddService from "./pages/company/AddService";
import ViewServices from "./pages/company/ViewServices";
import EditProfile from "./pages/company/EditProfile";
import EditService from "./pages/company/EditService";
import UserDashboard from "./pages/client/UserDashboard";
import ServiceDetails from "./pages/client/ServiceDetails";
import BookingPage from "./pages/booking/BookingPage";
import MyBookings from "./pages/client/MyBookings";
import CompanyBookings from "./pages/company/CompanyBookings";
import CompanyDetails from "./pages/client/CompanyDetails";
import ReviewPage from "./pages/client/ReviewPage";
function App() {
  return (
    <Routes>

      {/* Landing Page */}
      <Route
        path="/"
        element={<LandingPage />}
      />

      {/* Login */}
      <Route
        path="/login"
        element={<LoginChoice />}
      />

      {/* Register Selection */}
      <Route
        path="/register"
        element={<RegisterChoice />}
      />

      {/* Bride/Groom Register */}
      <Route
        path="/register/bride"
        element={<BrideRegister />}
      />

      {/* Company Register */}
      <Route
        path="/register/company"
        element={<CompanyRegister />}
      />

      
      <Route
  path="/user/dashboard"
  element={<UserDashboard />}
/>

      {/* Company Dashboard */}
      <Route
        path="/company/dashboard"
        element={<CompanyDashboard />}
      />

      {/* Add Service */}
      <Route
        path="/company/add-service"
        element={<AddService />}
      />

      {/* View Services */}
      <Route
        path="/company/view-services"
        element={<ViewServices />}
      />
      <Route
  path="/company/edit-profile"
  element={<EditProfile />}
/>
        <Route
  path="/company/edit-service/:id"
  element={<EditService />}
/>
<Route
  path="/service/:id"
  element={<ServiceDetails />}
/>
      <Route
  path="/booking/:id"
  element={<BookingPage />}
/>
    <Route
  path="/user/my-bookings"
  element={<MyBookings />}
/>
    <Route
  path="/company/bookings"
  element={<CompanyBookings />}
/>
    <Route
  path="/company/:id"
  element={<CompanyDetails />}
/>
    <Route path="/review/:id" element={<ReviewPage />} />
    </Routes>
  );
}

export default App;