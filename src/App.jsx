import { useState } from 'react'
import { Routes, Route} from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from "./components/Home"
import Roadmap from "./components/Roadmap"
import Problems from "./components/Problems"
import ProblemDetail from "./components/ProblemDetail"

function App() {
  return (
    <>
    <div className="flex flex-col h-screen overflow-hidden">
      <Navbar/>
      <div className="flex-1 overflow-hidden relative">
        <Routes>
          <Route path="/" element={<Home/>}></Route>
          <Route path="/roadmap" element={<Roadmap/>}></Route>
          <Route path="/problems" element={<Problems/>}></Route>
          <Route path="/problems/:id" element={<ProblemDetail/>}></Route>
        </Routes>
      </div>
    </div>
    </>
  )
}

export default App
