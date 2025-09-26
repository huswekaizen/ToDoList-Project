import { useState } from 'react'
import './App.css'
import Login from './web/login'
import Sign from './web/sign'
import Home from './web/home'
import Tasks from './web/tasks'
import CreateListPop from './web/createListPop'
import ShowList from './web/showList'
import PrivateRoute from './privateRoute';
import Note from './web/note'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
function App() {
  
  return (
    <>
     <BrowserRouter>
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/sign" element={<Sign />} />
            <Route path="/home" element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            } />
            <Route path="/note" element={
              <PrivateRoute>
                <Note />
              </PrivateRoute>
            } />
        </Routes>
     </BrowserRouter>
    </>
  )
}

export default App
