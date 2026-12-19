import { useEffect, useLayoutEffect, useRef } from 'react'
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration, useLocation } from 'react-router'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Toast } from '@/components/Toast'
import { Bag } from '@/screens/Bag'
import { Checkout } from '@/screens/Checkout'
import { Coupons } from '@/screens/Coupons'
import { Credits } from '@/screens/Credits'
import { Listing } from '@/screens/Listing'
import { NotFound } from '@/screens/NotFound'
import { Success } from '@/screens/Success'
import css from './App.module.css'

const titles: Record<string, string> = {
  '/': 'Second Hand: pre-owned history',
  '/bag': 'Your bag',
  '/coupons': 'Coupons',
  '/checkout': 'Checkout',
  '/success': 'Order placed',
  '/credits': 'Image credits',
}

function Shell() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-calm', pathname === '/checkout' || pathname === '/success')
  }, [pathname])

  // Announce each new screen by moving focus to it, but leave the first load alone.
  useEffect(() => {
    const title = titles[pathname] ?? 'Page not found'
    document.title = pathname === '/' ? title : `${title} | Second Hand`
    if (first.current) first.current = false
    else main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <div id="app" className={css.app}>
        <a className={css.skip} href="#main">Skip to content</a>
        <Header />
        <main id="main" ref={main} tabIndex={-1} aria-label={titles[pathname]}><Outlet /></main>
      </div>
      <Toast />
      <Footer />
      {/* Every fresh load has the key "default", so remember those by path instead. */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </>
  )
}

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: '/', element: <Listing /> },
      { path: '/bag', element: <Bag /> },
      { path: '/coupons', element: <Coupons /> },
      { path: '/checkout', element: <Checkout /> },
      { path: '/success', element: <Success /> },
      { path: '/credits', element: <Credits /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export const App = () => <RouterProvider router={router} />
