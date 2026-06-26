import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Sessions from './pages/Sessions';
import Settings from './pages/Settings';
import TourList from './pages/TourList';
import TourForm from './pages/TourForm';
import TourGroup from './pages/TourGroup';
import Leads from './pages/Leads';
import Bookings from './pages/Bookings';
import Contacts from './pages/Contacts';
import MainCategoryList from './pages/MainCategoryList';
import MainCategoryForm from './pages/MainCategoryForm';
import Content from './pages/Content';
import NotFound from './pages/NotFound';

export default function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

  return (
    <AuthProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="settings" element={<Settings />} />
              <Route path="tours" element={<TourList />} />
              <Route path="main-categories" element={<MainCategoryList />} />
              <Route path="main-categories/new" element={<MainCategoryForm />} />
              <Route path="main-categories/:id/edit" element={<MainCategoryForm />} />
              <Route path="content" element={<Content />} />
              <Route path="tours/new" element={<TourForm />} />
              <Route path="tours/group/:groupId" element={<TourGroup />} />
              <Route path="tours/:id/edit" element={<TourForm />} />
              <Route path="leads" element={<Leads />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="contacts" element={<Contacts />} />
              <Route path="sessions" element={<Sessions />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
