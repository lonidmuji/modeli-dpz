import {useEffect, useState} from 'react';
import Site from './components/Site';
import AdminDashboard from './pages/AdminDashboard';
export default function App() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => { const f = () => setPath(location.pathname); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  return path.startsWith('/admin') ? <AdminDashboard/> : <Site/>;
}
