import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import CreateEvent from "./pages/CreateEvent";
import EventList from "./pages/EventList";
import UploadPhotos from "./pages/UploadPhotos";
import Gallery from "./pages/Gallery";
import EventPage from "./pages/EventPage";
import FindMyPhotos from "./pages/FindMyPhotos";



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/create-event"
          element={<CreateEvent />}
        />

        <Route
          path="/events"
          element={<EventList />}
        />
        <Route
          path="/upload-photos/:eventId"
          element={<UploadPhotos />}
        />
        <Route
          path="/gallery/:eventId"
          element={<Gallery />}
        />
        <Route
          path="/event/:eventId"
          element={<EventPage />}
        />
        <Route
          path="/find-my-photos/:eventId"
          element={<FindMyPhotos />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;