import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import AdminDashboard from './pages/AdminDashboard';
import CompanyView from './pages/CompanyView';

// Helper for Nav Links
function NavLink({ to, children, active }) {
  return (
    <Link
      to={to}
      className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${active
        ? 'bg-white/10 text-white font-bold shadow-inner'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
        }`}
    >
      {children}
    </Link>
  );
}

function Layout() {
  const token = localStorage.getItem('token');
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-700">
      <nav className="fixed w-full top-0 z-50 bg-[#0B0F19]/95 backdrop-blur-xl border-b border-white/5 shadow-2xl transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-900 font-extrabold text-xl shadow-lg shadow-white/10 group-hover:rotate-12 transition-transform duration-300">
                J
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Job-Seeker</span>
            </Link>

            <div className="flex items-center gap-4">
              {!token ? (
                <>
                  <NavLink to="/signin" active={location.pathname === '/signin'}>Sign in</NavLink>
                  <Link
                    to="/signup"
                    className="px-6 py-2.5 rounded-full text-sm font-bold bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 hover:shadow-indigo-600/40 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    Get Started
                  </Link>
                </>
              ) : (
                <>
                  <NavLink to="/dashboard" active={location.pathname === '/dashboard'}>Dashboard</NavLink>
                  <button
                    onClick={handleLogout}
                    className="px-5 py-2 rounded-full text-sm font-bold bg-rose-500 text-white shadow-lg shadow-rose-500/30 hover:bg-rose-600 hover:shadow-rose-600/40 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/dashboard" element={<AdminDashboard />} />
          <Route path="/company/:id" element={<CompanyView />} />
        </Routes>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto py-6 px-4 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} P-Square Job Bank. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;
