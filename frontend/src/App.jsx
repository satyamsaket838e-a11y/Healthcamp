import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Register from './pages/Auth/Register';
import Login from './pages/Auth/Login';
import UserDashboard from './pages/User/Dashboard';
import CampDetail from './pages/User/CampDetail';
import MyCamps from './pages/User/MyCamps';
import HospitalDashboard from './pages/Hospital/Dashboard';
import HospitalAnalytics from './pages/Hospital/Analytics';
import CreateCamp from './pages/Hospital/CreateCamp';
import ManageCamps from './pages/Hospital/ManageCamps';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import 'leaflet/dist/leaflet.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Public */}
          <Route path="/"         element={<LandingPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login"    element={<Login />} />

          {/* User */}
          <Route path="/user/dashboard"   element={<UserDashboard />} />
          <Route path="/user/my-camps"    element={<MyCamps />} />
          <Route path="/user/camp/:id"    element={<CampDetail />} />

          {/* Hospital */}
          <Route path="/hospital/dashboard"        element={<HospitalDashboard />} />
          <Route path="/hospital/manage-camps"     element={<ManageCamps />} />
          <Route path="/hospital/analytics/:id"    element={<HospitalAnalytics />} />
          <Route path="/hospital/create-camp"      element={<CreateCamp />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
