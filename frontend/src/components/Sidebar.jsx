import { NavLink, useNavigate } from "react-router-dom";

import BrandLogo from "./ui/BrandLogo";

import ThemeToggle from "./ui/ThemeToggle";

import { useTheme } from "../context/ThemeContext";

import { useAuth } from "../context/AuthContext";
import { useStudio } from "../context/StudioContext";

import {

  getRoleLabel,

  isPlatformAdmin,

  canManageTeam,

  canCreateEvents,

  isStudioTeam,

} from "../services/authService";



function Sidebar({ closeMobile }) {

  const { theme } = useTheme();

  const { user, logout } = useAuth();
  const { studioName } = useStudio();

  const navigate = useNavigate();

  const isDark = theme === "dark";

  const platformAdmin = isPlatformAdmin(user);



  const navItems = [

    {

      name: "Dashboard",

      path: "/dashboard",

      show: true,

      icon: (

        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">

          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />

        </svg>

      ),

    },

    {

      name: platformAdmin ? "Events Overview" : "Events",

      path: "/events",

      show: platformAdmin || isStudioTeam(user),

      icon: (

        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">

          <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />

        </svg>

      ),

    },

    {

      name: "New Event",

      path: "/create-event",

      show: canCreateEvents(user),

      icon: (

        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">

          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />

        </svg>

      ),

    },

    {

      name: "Team",

      path: "/team",

      show: isStudioTeam(user) && !platformAdmin,

      icon: (

        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">

          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />

        </svg>

      ),

    },

    {

      name: "Leads",

      path: "/leads",

      show: canManageTeam(user) && !platformAdmin,

      icon: (

        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">

          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />

        </svg>

      ),

    },

    {

      name: "Studios",

      path: "/studios",

      show: platformAdmin,

      icon: (

        <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">

          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008H17.25v-.008z" />

        </svg>

      ),

    },

  ];



  const visibleNavItems = navItems.filter((item) => item.show);



  const initials = user?.name

    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()

    : "AD";



  const handleLogout = () => {

    logout();

    navigate("/login");

  };



  return (

    <div className={`h-full flex flex-col backdrop-blur-xl ${isDark ? "bg-noir-900/95" : "bg-white"}`}>

      <div className={`p-5 border-b ${isDark ? "border-white/5" : "border-brand-200/80"}`}>

        <BrandLogo light={isDark} size="sm" studioName={platformAdmin ? null : studioName} />

      </div>



      <nav className="flex-1 p-3 space-y-1">

        <p className={`px-3 py-2 text-[9px] uppercase tracking-[0.2em] font-semibold ${isDark ? "text-white/25" : "text-brand-400"}`}>Menu</p>

        {visibleNavItems.map((item, i) => (

          <NavLink

            key={item.name}

            to={item.path}

            onClick={closeMobile}

            style={{ animationDelay: `${i * 60 + 80}ms` }}

            className={({ isActive }) =>

              `group flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-all duration-300 animate-fade-up ${

                isActive

                  ? isDark

                    ? "bg-gradient-to-r from-accent-500/15 to-accent-500/5 text-accent-400 border border-accent-500/20 shadow-lg shadow-accent-500/5"

                    : "bg-accent-50 text-accent-600 border border-accent-100 shadow-sm"

                  : isDark

                    ? "text-white/50 hover:text-white hover:bg-white/5 border border-transparent"

                    : "text-brand-500 hover:text-brand-900 hover:bg-brand-50 border border-transparent"

              }`

            }

          >

            <span className="transition-transform duration-300 group-hover:scale-110">

              {item.icon}

            </span>

            {item.name}

          </NavLink>

        ))}

      </nav>



      <div className={`p-4 m-3 rounded-xl space-y-3 border ${isDark ? "glass-light border-white/5" : "bg-brand-50 border-brand-200/60"}`}>

        <div className="flex items-center justify-between px-1">

          <span className={`text-[9px] uppercase tracking-widest ${isDark ? "text-white/30" : "text-brand-400"}`}>Theme</span>

          <ThemeToggle />

        </div>

        <div className="flex items-center gap-3 px-1">

          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 text-white font-bold text-xs flex items-center justify-center shadow-lg shadow-accent-500/20">

            {initials}

          </div>

          <div className="flex-1 min-w-0">

            <p className={`text-xs font-semibold truncate ${isDark ? "text-white/90" : "text-brand-900"}`}>

              {user?.name || "Administrator"}

            </p>

            <p className={`text-[9px] uppercase tracking-wider ${isDark ? "text-accent-500/50" : "text-brand-400"}`}>

              {getRoleLabel(user?.role) || "Pro Host"}

            </p>

          </div>

        </div>

        <button

          onClick={handleLogout}

          className={`w-full text-[10px] font-semibold uppercase tracking-wider py-2 rounded-lg transition cursor-pointer ${

            isDark ? "text-white/40 hover:text-white hover:bg-white/5" : "text-brand-400 hover:text-brand-700 hover:bg-brand-100"

          }`}

        >

          Sign Out

        </button>

      </div>

    </div>

  );

}



export default Sidebar;

