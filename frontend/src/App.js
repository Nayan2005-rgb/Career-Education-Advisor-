import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import CareerDetail from './pages/CareerDetail';
import SchoolFinderPage from './pages/SchoolFinder';
import GovtResidentialSchoolFinderPage from './pages/GovtResidentialSchoolFinder';
import CollegeFinderPage from './pages/CollegeFinder';
import CourseFinderPage from './pages/CourseFinder';
import EntranceExamFinderPage from './pages/EntranceExamFinder';
import ScholarshipFinderPage from './pages/ScholarshipFinder';
import AisheCollegeStatistics from './pages/AisheCollegeStatistics';
import ResumeDashboard from './pages/ResumeDashboard';
import ResumeBuilder from './pages/ResumeBuilder';
import OpportunityFinderPage from './pages/OpportunityFinder';
import OpportunityRecommendationsPage from './pages/OpportunityRecommendations';
import SavedOpportunitiesPage from './pages/SavedOpportunities';
import ApplicationTrackerPage from './pages/ApplicationTracker';

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem('token')
  );

  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const syncAuth = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };

    syncAuth();
    window.addEventListener('auth:unauthorized', syncAuth);
    window.addEventListener('storage', syncAuth);

    return () => {
      window.removeEventListener('auth:unauthorized', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  const PrivateRoute = ({ children }) =>
    isAuthenticated ? children : <Navigate to="/login" replace />;

  return (
    <>
      {location.pathname !== '/login' &&
        location.pathname !== '/register' && (
          <Navbar
            isAuthenticated={isAuthenticated}
            onLogout={handleLogout}
          />
        )}

      <main
        className={
          ['/', '/login', '/register', '/aishe/college-statistics'].includes(location.pathname)
            ? 'container landing-container'
            : 'container'
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/login"
            element={
              <Login onLogin={() => setIsAuthenticated(true)} />
            }
          />

          <Route
            path="/register"
            element={
              <Register onRegister={() => setIsAuthenticated(true)} />
            }
          />

          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />

          <Route
            path="/career/:careerTitle"
            element={
              <PrivateRoute>
                <CareerDetail />
              </PrivateRoute>
            }
          />

          <Route
            path="/school-finder"
            element={<SchoolFinderPage />}
          />

          <Route
            path="/govt-residential-school-finder"
            element={<GovtResidentialSchoolFinderPage />}
          />

          <Route
            path="/college-finder"
            element={<CollegeFinderPage />}
          />

          <Route
            path="/course-finder"
            element={<CourseFinderPage />}
          />

          <Route
            path="/entrance-exam-finder"
            element={<EntranceExamFinderPage />}
          />

          <Route
            path="/scholarship-finder"
            element={<ScholarshipFinderPage />}
          />

          {/* AISHE Statistics */}
          <Route
            path="/aishe/college-statistics"
            element={<AisheCollegeStatistics />}
          />

          {/* Resume Builder */}
          <Route
            path="/resume-dashboard"
            element={
              <PrivateRoute>
                <ResumeDashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/resume-builder"
            element={
              <PrivateRoute>
                <ResumeBuilder />
              </PrivateRoute>
            }
          />

          <Route
            path="/resume-builder/:id"
            element={
              <PrivateRoute>
                <ResumeBuilder />
              </PrivateRoute>
            }
          />

          {/* Internship & Job Finder */}
          <Route
            path="/opportunity-finder"
            element={<OpportunityFinderPage />}
          />

          <Route
            path="/opportunity-recommendations"
            element={
              <PrivateRoute>
                <OpportunityRecommendationsPage />
              </PrivateRoute>
            }
          />

          <Route
            path="/saved-opportunities"
            element={
              <PrivateRoute>
                <SavedOpportunitiesPage />
              </PrivateRoute>
            }
          />

          <Route
            path="/application-tracker"
            element={
              <PrivateRoute>
                <ApplicationTrackerPage />
              </PrivateRoute>
            }
          />

          <Route
            path="*"
            element={
              <div className="not-found-page">
                <h1>404 — Page Not Found</h1>
                <p>The page you are looking for does not exist or has been moved.</p>
                <Link to="/" className="btn-primary">Back to Home</Link>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}


function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;


