import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { RootLayout } from '@/app/layouts/RootLayout'

const HomePage = lazy(() => import('@/pages/HomePage'))
const AllToolsPage = lazy(() => import('@/pages/AllToolsPage'))
const CategoryPage = lazy(() => import('@/pages/CategoryPage'))
const ToolPage = lazy(() => import('@/pages/ToolPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const CollectionsPage = lazy(() => import('@/pages/CollectionsPage'))
const ChangelogPage = lazy(() => import('@/pages/ChangelogPage'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Suspense fallback={<PageLoader />}><HomePage /></Suspense> },
      { path: 'tools', element: <Suspense fallback={<PageLoader />}><AllToolsPage /></Suspense> },
      { path: 'tools/:toolId', element: <Suspense fallback={<PageLoader />}><ToolPage /></Suspense> },
      { path: 'category/:category', element: <Suspense fallback={<PageLoader />}><CategoryPage /></Suspense> },
      { path: 'about', element: <Suspense fallback={<PageLoader />}><AboutPage /></Suspense> },
      { path: 'privacy', element: <Suspense fallback={<PageLoader />}><PrivacyPage /></Suspense> },
      { path: 'dashboard', element: <Suspense fallback={<PageLoader />}><DashboardPage /></Suspense> },
      { path: 'collections', element: <Suspense fallback={<PageLoader />}><CollectionsPage /></Suspense> },
      { path: 'changelog', element: <Suspense fallback={<PageLoader />}><ChangelogPage /></Suspense> },
      { path: '*', element: <Suspense fallback={<PageLoader />}><NotFoundPage /></Suspense> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
