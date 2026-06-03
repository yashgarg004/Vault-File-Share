import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import Layout from './Layout.jsx'
import LoginPage from './Pages/Authentication/LoginPage.jsx'
import RegisterPage from './Pages/Authentication/RegisterPage.jsx'
import MainPage from './Pages/Main/Mainpage.jsx'
import SendMainPage from './Pages/Send/Send.jsx'
import ReceivePage from './Pages/Receive/Receive.jsx'
import UserProfile from './Pages/Profile/UserProfile.jsx'
import UserEditProfile from './Pages/Profile/ProfileEditPage.jsx'
import PricingPage from './Pages/Pricing/PricingPage.jsx'
import SetupUsername from './Pages/Profile/SetProfile.jsx'
import DashboardPage from './Pages/Dashboard/Dashboard.jsx'
import FilesPage from './Pages/Files/FilesPage.jsx'
import PublicFilePage from './Pages/Profile/PublicFilePage.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children:[
      {
        path: "",
        element: <MainPage/>
      },
      {
        path: "login",
        element: <LoginPage />
      },
      {
        path: "register",
        element: <RegisterPage/>
      },
      {
        path: "send",
        element: <SendMainPage/>
      },
      {
        path: "pricing",
        element: <PricingPage/>
      },
      {
        path: "receive/:accessToken",
        element: <ReceivePage/>
      },
      {
        path: "profile/:userName",
        element: <UserProfile/>
      },
      {
        path: "edit-profile/:userName",
        element: <UserEditProfile/>
      },
      {
        path: "/setup-username",
        element: <SetupUsername/>

      },{
        path: "/dashboard",
        element: <DashboardPage/>
      },{
        path:"/files",
        element: <FilesPage/>
      },
      {
        path:"/public/:transactionId",
        element:<PublicFilePage/>
      },
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
