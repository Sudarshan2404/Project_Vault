import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Login from "./pages/Login.tsx";
import Home from "./pages/Home.tsx";
import Explore from "./pages/Explore.tsx";
import Notifications from "./pages/Notifications.tsx";
import ProtectedRoute from "./routes/ProtectedRoute.tsx";
import RedirectRoute from "./routes/Redirect..tsx";
import Err500 from "./pages/Error_pages/Err500.tsx";
import Profile from "./pages/Profile.tsx";
import Avtar_bio from "./pages/Avtar_bio.tsx";
import CreateProject from "./pages/CreateProject.tsx";
import ProjectDetail from "./pages/ProjectDetail.tsx";
import PublicProfile from "./pages/PublicProfile.tsx";

const App = () => {
  return (
    <>
      <Routes>
        <Route element={<RedirectRoute />}>
          <Route path="/auth" element={<Login />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/edit" element={<Avtar_bio />} />
          <Route path="/user/:userId" element={<PublicProfile />} />
          <Route path="/Avtar" element={<Avtar_bio />} />
          <Route path="/projects/new" element={<CreateProject />} />
          <Route path="/project/:projectId" element={<ProjectDetail />} />
        </Route>
        <Route path="/500" element={<Err500 />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        draggable
      />
    </>
  );
};

export default App;
