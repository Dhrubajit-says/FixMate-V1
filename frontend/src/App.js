import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';

// Import Error Boundary
import ErrorBoundary from './components/ErrorBoundary';

// Import Layout Components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// Import UI Components
import LoadingSpinner from './components/ui/LoadingSpinner';

// Lazy load components for better performance
const HeroSection = lazy(() => import('./components/sections/HeroSection'));
const ServicesSection = lazy(() => import('./components/sections/ServicesSection'));
const CustomEstimateSection = lazy(() => import('./components/sections/CustomEstimateSection'));
const StatsSection = lazy(() => import('./components/sections/StatsSection'));
const FeaturedServices = lazy(() => import('./components/sections/FeaturedServices'));
const TestimonialsSection = lazy(() => import('./components/sections/TestimonialsSection'));
const CTASection = lazy(() => import('./components/sections/CTASection'));

// Lazy load auth components
const LoginPage = lazy(() => import('./components/auth/LoginPage'));
const VendorLoginPage = lazy(() => import('./components/auth/VendorLoginPage'));
const VendorRegistrationPage = lazy(() => import('./components/auth/VendorRegistrationPage'));
const AdminLoginPage = lazy(() => import('./components/auth/AdminLoginPage'));

// Lazy load admin components
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute'));

// Loading fallback component
const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <LoadingSpinner size="lg" text="Loading..." />
  </div>
);

// Home Page Component with Suspense
const HomePage = () => (
  <Suspense fallback={<LoadingFallback />}>
    <main>
      <HeroSection />
      <ServicesSection />
      <CustomEstimateSection />
      <StatsSection />
      <FeaturedServices />
      <TestimonialsSection />
      <CTASection />
    </main>
  </Suspense>
);

// Route wrapper with Suspense
const SuspenseRoute = ({ children }) => (
  <Suspense fallback={<LoadingFallback />}>
    {children}
  </Suspense>
);

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="App">
          <Routes>
            {/* Public routes with header and footer */}
            <Route path="/" element={
              <>
                <Header />
                <HomePage />
                <Footer />
              </>
            } />
            <Route path="/login" element={
              <SuspenseRoute>
                <Header />
                <LoginPage />
                <Footer />
              </SuspenseRoute>
            } />
            <Route path="/vendor-login" element={
              <SuspenseRoute>
                <Header />
                <VendorLoginPage />
                <Footer />
              </SuspenseRoute>
            } />
            <Route path="/vendor-registration" element={
              <SuspenseRoute>
                <Header />
                <VendorRegistrationPage />
                <Footer />
              </SuspenseRoute>
            } />
            
            {/* Admin routes without header and footer */}
            <Route path="/adminlogin" element={
              <SuspenseRoute>
                <AdminLoginPage />
              </SuspenseRoute>
            } />
            <Route path="/admin/dashboard" element={
              <SuspenseRoute>
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              </SuspenseRoute>
            } />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;