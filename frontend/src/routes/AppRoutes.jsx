import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import Home from '../pages/public/Home';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import PrivacyPage from '../pages/public/PrivacyPage';
import TermsPage from '../pages/public/TermsPage';
import ArticleDetails from '../pages/public/ArticleDetails';
import StoryDetails from '../pages/public/StoryDetails';
import EpisodeDetails from '../pages/public/EpisodeDetails';
import CategoryPage from '../pages/public/CategoryPage';
import TrendingPage from '../pages/public/TrendingPage';
import ArticlesPage from '../pages/public/ArticlesPage';
import StoriesPage from '../pages/public/StoriesPage';
import AuthorPage from '../pages/public/AuthorPage';
import NotFound from '../pages/public/NotFound';
import AdminLogin from '../pages/admin/Login';
import AuthorLogin from '../pages/author/Login';
import AdminDashboard from '../pages/admin/Dashboard';
import ManageNews from '../pages/admin/ManageNews';
import CreateNews from '../pages/admin/CreateNews';
import EditNews from '../pages/admin/EditNews';
import Categories from '../pages/admin/Categories';
import Stories from '../pages/admin/Stories';
import Episodes from '../pages/admin/Episodes';
import Authors from '../pages/admin/Authors';
import AuthorActivity from '../pages/admin/AuthorActivity';
import MediaLibrary from '../pages/admin/MediaLibrary';
import Tags from '../pages/admin/Tags';
import Comments from '../pages/admin/Comments';
import Advertisements from '../pages/admin/Advertisements';
import BreakingNews from '../pages/admin/BreakingNews';
import Analytics from '../pages/admin/Analytics';
import Settings from '../pages/admin/Settings';
import HomepageManagement from '../pages/admin/HomepageManagement';
import AdminProfile from '../pages/admin/AdminProfile';

const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      { path: 'terms', element: <TermsPage /> },
      { path: 'articles', element: <ArticlesPage /> },
      { path: 'stories', element: <StoriesPage /> },
      { path: 'story/:slug', element: <StoryDetails /> },
      { path: 'episode/:slug', element: <EpisodeDetails /> },
      { path: 'article/:slug', element: <ArticleDetails /> },
      { path: 'category/:slug', element: <CategoryPage /> },
      { path: 'author/login', element: <AuthorLogin /> },
      { path: 'author/:id', element: <AuthorPage /> },
      { path: 'trending', element: <TrendingPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/admin',
    children: [
      { path: 'login', element: <AdminLogin /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, element: <Navigate to="dashboard" replace /> },
              { path: 'dashboard', element: <AdminDashboard /> },
              { path: 'homepage', element: <HomepageManagement /> },
              { path: 'profile', element: <AdminProfile /> },
              { path: 'news', element: <ManageNews /> },
              { path: 'news/create', element: <CreateNews /> },
              { path: 'news/edit/:id', element: <EditNews /> },
              { path: 'categories', element: <Categories /> },
              { path: 'stories', element: <Stories /> },
              { path: 'episodes', element: <Episodes /> },
              { path: 'authors', element: <Authors /> },
              { path: 'author-activity', element: <AuthorActivity /> },
              { path: 'tags', element: <Tags /> },
              { path: 'media', element: <MediaLibrary /> },
              { path: 'comments', element: <Comments /> },
              { path: 'ads', element: <Advertisements /> },
              { path: 'breaking', element: <BreakingNews /> },
              { path: 'analytics', element: <Analytics /> },
              { path: 'settings', element: <Settings /> },
            ],
          },
        ],
      },
    ],
  },
]);

const AppRoutes = () => (
  <RouterProvider
    router={router}
    future={{ v7_startTransition: true }}
  />
);

export default AppRoutes;
