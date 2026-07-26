import { useLocation, useRoutes } from "react-router-dom";

import { useEffect, useRef, useState } from "react";



import LandingPage from "../pages/LandingPage";

import Login from "../pages/Login";

import Dashboard from "../pages/Dashboard";

import CreateEvent from "../pages/CreateEvent";

import EventList from "../pages/EventList";

import FolderManagement from "../pages/FolderManagement";

import UploadPhotos from "../pages/UploadPhotos";

import Gallery from "../pages/Gallery";

import PhotoBin from "../pages/PhotoBin";

import EventPage from "../pages/EventPage";

import FindMyPhotos from "../pages/FindMyPhotos";

import Team from "../pages/Team";

import Studios from "../pages/Studios";

import Leads from "../pages/Leads";

import PublicLeadForm from "../pages/PublicLeadForm";
import ClientPortal from "../pages/ClientPortal";

import ProtectedRoute from "./ProtectedRoute";



const STUDIO_TEAM = ["studio_owner", "manager", "staff", "photographer", "lead_editor"];

const EVENT_CREATORS = ["studio_owner", "manager", "lead_editor"];

const TEAM_MANAGERS = ["studio_owner", "manager", "lead_editor"];

const PLATFORM_ADMIN = ["platform_admin", "super_admin"];



const routes = [

  { path: "/", element: <LandingPage /> },

  { path: "/login", element: <Login /> },

  {

    path: "/dashboard",

    element: (

      <ProtectedRoute roles={[...STUDIO_TEAM, ...PLATFORM_ADMIN, "client"]}>

        <Dashboard />

      </ProtectedRoute>

    ),

  },

  {

    path: "/create-event",

    element: (

      <ProtectedRoute roles={EVENT_CREATORS}>

        <CreateEvent />

      </ProtectedRoute>

    ),

  },

  {

    path: "/events",

    element: (

      <ProtectedRoute roles={[...STUDIO_TEAM, ...PLATFORM_ADMIN]}>

        <EventList />

      </ProtectedRoute>

    ),

  },

  {

    path: "/events/:eventId/folders",

    element: (

      <ProtectedRoute roles={STUDIO_TEAM}>

        <FolderManagement />

      </ProtectedRoute>

    ),

  },

  {

    path: "/upload-photos/:eventId/:folderId",

    element: (

      <ProtectedRoute roles={STUDIO_TEAM}>

        <UploadPhotos />

      </ProtectedRoute>

    ),

  },

  {

    path: "/gallery/:eventId/:folderId/bin",

    element: (

      <ProtectedRoute roles={["studio_owner", "manager", "lead_editor"]}>

        <PhotoBin />

      </ProtectedRoute>

    ),

  },

  {

    path: "/gallery/:eventId/:folderId",

    element: (

      <ProtectedRoute roles={STUDIO_TEAM}>

        <Gallery />

      </ProtectedRoute>

    ),

  },

  {

    path: "/team",

    element: (

      <ProtectedRoute roles={STUDIO_TEAM}>

        <Team />

      </ProtectedRoute>

    ),

  },

  {

    path: "/studios",

    element: (

      <ProtectedRoute roles={PLATFORM_ADMIN}>

        <Studios />

      </ProtectedRoute>

    ),

  },

  { path: "/event/:eventId/folder/:folderId", element: <Gallery readOnly /> },

  { path: "/event/:eventId", element: <EventPage /> },

  { path: "/find-my-photos/:eventId", element: <FindMyPhotos /> },

  {

    path: "/leads",

    element: (

      <ProtectedRoute roles={TEAM_MANAGERS}>

        <Leads />

      </ProtectedRoute>

    ),

  },

  { path: "/embed/leads/:studioId", element: <PublicLeadForm /> },
  { path: "/connect/:studioId", element: <PublicLeadForm /> },
  { path: "/portal/:leadId", element: <ClientPortal /> },
];



function AnimatedRoutes() {

  const location = useLocation();

  const [displayLocation, setDisplayLocation] = useState(location);

  const [stage, setStage] = useState("enter");

  const prevPath = useRef(location.pathname);



  useEffect(() => {

    if (location.pathname !== prevPath.current) {

      setStage("exit");

    }

  }, [location.pathname]);



  const handleAnimationEnd = () => {

    if (stage === "exit") {

      setDisplayLocation(location);

      prevPath.current = location.pathname;

      setStage("enter");

    }

  };



  const element = useRoutes(routes, displayLocation);



  return (

    <div

      className={`route-transition route-${stage}`}

      onAnimationEnd={handleAnimationEnd}

    >

      {element}

    </div>

  );

}



export default AnimatedRoutes;

