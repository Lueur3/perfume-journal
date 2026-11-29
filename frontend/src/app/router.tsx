import { createBrowserRouter, Link, Navigate } from 'react-router';
import { App } from './App';
import { PerfumeListPage } from '../features/perfumes/PerfumeListPage';
import { PerfumeDetailPage } from '../features/perfumes/PerfumeDetailPage';
import { PerfumeCreatePage } from '../features/perfumes/PerfumeCreatePage';

export const router = createBrowserRouter([{
  element: <App />,
  children: [
    { path: '/', element: <Navigate to="/perfumes" replace /> },
    { path: '/perfumes', element: <PerfumeListPage /> },
    { path: '/perfumes/new', element: <PerfumeCreatePage /> },
    { path: '/perfumes/:perfumeId', element: <PerfumeDetailPage /> },
    { path: '*', element: <div className="empty-state"><h1>Page not found</h1>
      <Link className="button" to="/perfumes">The collection</Link></div> },
  ],
}]);
