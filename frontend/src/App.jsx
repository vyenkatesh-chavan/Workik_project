import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
//import GitName from './name';// Ensure the path is correct
import Home from './home'; 
import GitHubTestCaseChat from './testcode'; // Ensure the path is correct
import FileStr from './display_file'; // Ensure the path is correct
//import Nav from './nav';// Ensure the path is correct
function App() {
 // const [count, setCount] = useState(0)

  return (
    <>
    <BrowserRouter>
      <Routes>
       
        <Route path="/" element={<Home />} />
        <Route path="/display_file" element={<FileStr />} />
        <Route path="/generate-tests" element={<GitHubTestCaseChat />} />
      </Routes>
    </BrowserRouter>
    
    </>
  )
}

export default App
