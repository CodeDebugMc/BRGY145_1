import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Menu,
  MenuItem,
  IconButton,
} from "@mui/material";
import {
  AccountCircle as AccountCircleIcon,
  Logout as LogoutIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Home as HomeIcon,
} from "@mui/icons-material";

import Login from "./components/Login";
import Indigency from "./components/Indigency";
import CertificationAction from "./components/CertificationAction";
import Home from "./components/Home";
import UserManagement from "./components/UserManagement";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import BarangayClearance from "./components/BarangayClearance";
import Sidebar from "./components/Sidebar";
import OathJobSeeker from "./components/OathJobSeeker";
import SoloParentForm from "./components/SoloParentForm";
import BarangayClearanceCRUD from "./components/BarangayClearanceCRUD";
import BusinessClearance from "./components/BusinessClearance";
import SettingsForm from "./components/SettingsForm";

// ========================== Header ==========================
function Header({ settings }) {
  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        bgcolor: settings.header_color || "primary.main",
      }}
    >
      <Toolbar>
        {settings.logo_url && (
          <img
            src={`http://localhost:5000${settings.logo_url}`}
            alt="Logo"
            style={{ height: "56px", margin: "0px 10px 0px 130px" }}
          />
        )}
        <Typography variant="h6" noWrap>
          {settings.company_name || "My Company"}
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

// ========================== Footer ==========================
function FooterSection({ settings }) {
  return (
    <Box
      component="footer"
      sx={{
        width: "100%",
        position: "fixed",
        bottom: 0,
        left: 0,
        zIndex: (theme) => theme.zIndex.drawer + 1,
        bgcolor: settings.footer_color || "#ffffff",
        color: "black",
        textAlign: "center",
        padding: "20px",
      }}
    >
      <Typography variant="body1">
        {settings.footer_text || "Default Footer Text"}
      </Typography>
    </Box>
  );
}

// ========================== App Routes ==========================
function AppRoutes({ fetchSettings, handlePreview }) {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={<Navigate to={user ? "/home" : "/login"} replace />}
      />
      <Route
        path="/home"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <Home />
          </ProtectedRoute>
        }
      />
      <Route
        path="/residents"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]} />
        }
      />
      <Route
        path="/certification-action"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <CertificationAction />
          </ProtectedRoute>
        }
      />
      <Route
        path="/indigency"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <Indigency />
          </ProtectedRoute>
        }
      />
      <Route
        path="/barangay-clearance"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <BarangayClearance />
          </ProtectedRoute>
        }
      />
      <Route
        path="/oath-job-seeker"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <OathJobSeeker />
          </ProtectedRoute>
        }
      />
      <Route
        path="/solo-parent-form"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <SoloParentForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business-clearance"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <BusinessClearance />
          </ProtectedRoute>
        }
      />
      <Route
        path="/clearance"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <BarangayClearanceCRUD />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute requiredPermission="manage_users">
            <UserManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/company-settings"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff", "chairman"]}>
            <SettingsForm onUpdate={fetchSettings} onPreview={handlePreview} />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

// ========================== App Content ==========================
function AppContent() {
  const { user, loading } = useAuth();
  const [settings, setSettings] = useState({});

  // Fetch settings from backend
  const fetchSettings = useCallback(async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/company-settings"
      );
      setSettings(response.data);
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  }, []);

  // Live preview handler
  const handlePreview = useCallback((liveData) => {
    setSettings(liveData);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  if (loading) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" color="primary">
          Loading...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {user && <Sidebar />}

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <AppRoutes
          fetchSettings={fetchSettings}
          handlePreview={handlePreview}
        />
      </Box>

      {/* Header and Footer */}
      <Header settings={settings} />
      <FooterSection settings={settings} />
    </Box>
  );
}

// ========================== Main App ==========================
function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

// ========================== Navigation ==========================
function Navigation() {
  const { user, logout, hasPermission } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setAnchorEl(null);
    navigate("/home");
  };

  const navigationItems = [
    {
      path: "/home",
      label: "Home",
      icon: <HomeIcon />,
      permission: "view_dashboard",
    },
    {
      path: "/residents",
      label: "Residents",
      icon: <PeopleIcon />,
      permission: "manage_residents",
    },
    {
      path: "/certificates",
      label: "Certificates",
      icon: <AssignmentIcon />,
      permission: "manage_certificates",
      hasDropdown: true,
      dropdownItems: [
        { path: "/certification-action", label: "Certification Action" },
        { path: "/indigency", label: "Indigency" },
      ],
    },
    {
      path: "/users",
      label: "Users",
      icon: <SettingsIcon />,
      permission: "manage_users",
    },
  ].filter((item) => hasPermission(item.permission));

  return (
    <AppBar position="fixed" sx={{ bgcolor: "#445C3C", zIndex: 1201 }}>
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <IconButton
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            sx={{ display: { md: "none" }, mr: 2 }}
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </IconButton>
        </Box>

        <Box>
          <Typography variant="body2" sx={{ color: "white", mr: 2 }}>
            {user?.name} ({user?.role?.toUpperCase()})
          </Typography>
          <IconButton
            color="inherit"
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <AccountCircleIcon />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>

      {mobileMenuOpen && (
        <Box sx={{ px: 2, pb: 2, bgcolor: "#445C3C" }}>
          {navigationItems.map((item) => (
            <Box key={item.path}>
              {item.hasDropdown ? (
                <>
                  <Button
                    fullWidth
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    endIcon={
                      dropdownOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />
                    }
                    sx={{ justifyContent: "flex-start", color: "white" }}
                  >
                    {item.label}
                  </Button>
                  {dropdownOpen &&
                    item.dropdownItems.map((sub) => (
                      <Button
                        key={sub.path}
                        fullWidth
                        href={sub.path}
                        sx={{ color: "white", pl: 4 }}
                      >
                        {sub.label}
                      </Button>
                    ))}
                </>
              ) : (
                <Button fullWidth href={item.path} sx={{ color: "white" }}>
                  {item.label}
                </Button>
              )}
            </Box>
          ))}
        </Box>
      )}
    </AppBar>
  );
}

export default function WrappedApp() {
  return <App />;
}
