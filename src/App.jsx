import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute"
import DocumentChat from "./pages/DocumentChat"
import GeneralChat from "./pages/GeneralChat";

function App() {
 

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path ="/" element={<SignIn/>}/>
          <Route path="/signup" element={<SignUp/>}/>
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
          <Route path="/general-chat" element={<ProtectedRoute><GeneralChat/></ProtectedRoute>}/>
          <Route path="/document-chat" element={<ProtectedRoute><DocumentChat/></ProtectedRoute>}/>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App;