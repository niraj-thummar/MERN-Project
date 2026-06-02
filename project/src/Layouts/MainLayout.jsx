import Header from '../Components/Header'
import Footer from '../Components/Footer'
import { Outlet } from 'react-router-dom'

function MainLayout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />

      <main className="container my-4 flex-grow-1">
        {children || <Outlet />}
      </main>

      <Footer />
    </div>
  )
}

export default MainLayout
