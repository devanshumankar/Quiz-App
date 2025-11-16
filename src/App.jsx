import { useState } from 'react'
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import './App.css'
import Login from './Login/Login'
import Admin from './Admin/Admin'
import User from './User/User'

function App() {
  const [count, setCount] = useState(0)
  const router = createBrowserRouter([
    {
      path: "",
      element: <Login></Login>
    },
    {
      path: "/admin",
      element: <Admin></Admin>
    },
    {
      path: "/user",
      element: <User></User>
    }
  ])
  return (
    <RouterProvider router={router}>

    </RouterProvider>
  )
}

export default App
