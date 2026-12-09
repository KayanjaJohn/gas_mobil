import { useState, useEffect, useContext } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import {
  Box, Drawer, AppBar, Toolbar, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, IconButton, Typography, Divider,
  useTheme, CssBaseline,
} from "@mui/material";
import {
  Menu as MenuIcon, Dashboard, ShoppingCart, LocalShipping,
  People, Assessment, Notifications, SupportAgent, ChevronLeft, ChevronRight,
  Brightness4, Brightness7, Logout, Inventory,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";
import ColorModeContext from "../theme";
import NotificationBell from "./NotificationBell";

const expandedDrawerWidth = 260;
const collapsedDrawerWidth = 72;

const navItems = [
  { text: "Dashboard", path: "/dashboard", icon: <Dashboard /> },
  { text: "Orders", path: "/orders", icon: <ShoppingCart /> },
  { text: "Products", path: "/products", icon: <Inventory /> },
  { text: "Catalogue", path: "/catalog", icon: <Inventory /> },
  { text: "Drivers", path: "/drivers", icon: <LocalShipping /> },
  { text: "Customers", path: "/customers", icon: <People /> },
  { text: "Reports", path: "/reports", icon: <Assessment /> },
  { text: "Notifications", path: "/notifications", icon: <Notifications /> },
  { text: "Support Center", path: "/support", icon: <SupportAgent /> },
];

export default function Layout() {
  const { user, token, isLoading, logout, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerCollapsed, setDrawerCollapsed] = useState(false);
  const colorMode = useContext(ColorModeContext);
  const isDark = theme.palette.mode === "dark";
  const portalBackground = isDark
    ? "radial-gradient(ellipse at 55% 28%, rgba(0,146,66,.28) 0%, rgba(0,70,36,.12) 40%, transparent 75%), linear-gradient(145deg,#00170C 0%,#00351E 52%,#00140B 100%)"
    : "#F3EBDD";
  const sidebarBackground = isDark
    ? "radial-gradient(ellipse at 50% 22%, rgba(0,154,69,.36) 0%, rgba(0,74,40,.16) 42%, transparent 76%), linear-gradient(180deg,#002A19 0%,#00170C 100%)"
    : "#FFF8EE";
  const foreground = isDark ? "#FFF8EE" : "#0B3D2E";

  const drawerWidth = drawerCollapsed ? collapsedDrawerWidth : expandedDrawerWidth;

  const isActiveRoute = (path: string) =>
    path === "/dashboard"
      ? location.pathname === "/dashboard" || location.pathname === "/"
      : location.pathname.startsWith(path);

  useEffect(() => {
    if (error && error.includes("Session expired")) {
      logout();
      navigate("/login");
    }
  }, [error, logout, navigate]);

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (!user) {
    return <NavigateToLogin />;
  }

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", background: sidebarBackground, color: foreground, "& .MuiTypography-root": { color: foreground }, "& .MuiListItemIcon-root": { color: foreground }, "& .MuiDivider-root": { borderColor: isDark ? "#315C4D" : "#D8CDBB" } }}>
      <Toolbar sx={{ justifyContent: "center", background: sidebarBackground, color: foreground, gap: 1 }}>
        <Box component="img" src="/agent/gasmobil-mark.png?v=20261105" alt="GasMobil" sx={{ width: 38, height: 38, objectFit: "contain" }} />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {drawerCollapsed ? "GM" : "GasMobil"}
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ flex: 1, px: 1 }}>
        {navItems.map((item) => {
          const active = isActiveRoute(item.path);
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                selected={active}
                onClick={() => { navigate(item.path); setMobileOpen(false); }}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  color: foreground,
                  "&:hover": { backgroundColor: isDark ? "rgba(255,248,238,0.10)" : "rgba(11,61,46,0.08)" },
                  justifyContent: drawerCollapsed ? "center" : "flex-start",
                  px: 2,
                  "&.Mui-selected": {
                    backgroundColor: "rgba(243,106,33,0.20)",
                    color: "#D95B17",
                    "& .MuiListItemIcon-root": { color: "#F36A21" },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: drawerCollapsed ? 0 : 40, justifyContent: "center" }}>
                  {item.icon}
                </ListItemIcon>
                {!drawerCollapsed && <ListItemText primary={item.text} />}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography variant="caption" color="text.secondary">
          Station
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {user?.station?.name || "No Station"}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          {user?.email}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{ background: sidebarBackground, color: foreground,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          transition: theme.transitions.create(["width", "margin"], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2, display: { sm: "none" } }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            GasMobil Agent
          </Typography>
          <Typography variant="body2" sx={{ mr: 2, display: { xs: "none", md: "block" } }}>
            {user?.station?.name ? `${user.station.name} | ${user.email}` : user?.email}
          </Typography>
          <NotificationBell token={token || ""} userRole="agent" />
          <IconButton color="inherit" onClick={colorMode.toggleColorMode}>
            {theme.palette.mode === "dark" ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
          <IconButton color="inherit" onClick={() => { logout(); navigate("/login"); }}>
            <Logout />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: expandedDrawerWidth, background: sidebarBackground, color: foreground, borderColor: isDark ? "#315C4D" : "#D8CDBB" },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, transition: theme.transitions.create("width"), background: "radial-gradient(ellipse at 50% 22%, rgba(0,154,69,.36) 0%, rgba(0,74,40,.16) 42%, transparent 76%), linear-gradient(180deg,#002A19 0%,#00170C 100%)", color: "#FFF8EE", borderColor: "#315C4D" },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` }, minHeight: "100vh", background: portalBackground, color: foreground }}>
        <Toolbar />
        {error && (
          <Box sx={{ mb: 2, p: 2, bgcolor: "error.light", color: "error.contrastText", borderRadius: 1 }}>
            {error}
          </Box>
        )}
        <Outlet />

        <Box component="footer" sx={{ mt: 4, pt: 2, borderTop: 1, borderColor: "divider", display: "flex", flexWrap: "wrap", gap: 2 }}>
          <Typography variant="caption" sx={{ width: "100%", opacity: 0.75 }}>GasMobil Uganda · Legal &amp; Policies</Typography>
          <Typography component="a" variant="body2" href="https://raw.githubusercontent.com/KayanjaJohn/gas_mobil/fix/gasmobil-final-release-20261111/docs/policies/GasMobil_Uganda_Data_Protection_and_Privacy_Policy_v1.0.pdf" target="_blank" rel="noopener noreferrer" sx={{ color: "inherit", textDecoration: "underline" }}>Data Protection &amp; Privacy Policy</Typography>
          <Typography component="a" variant="body2" href="https://raw.githubusercontent.com/KayanjaJohn/gas_mobil/fix/gasmobil-final-release-20261111/docs/policies/GasMobil_Uganda_Information_Security_Policy_v1.0.pdf" target="_blank" rel="noopener noreferrer" sx={{ color: "inherit", textDecoration: "underline" }}>Information Security Policy</Typography>
        </Box>
      </Box>
    </Box>
  );
}

function NavigateToLogin() {
  const navigate = useNavigate();
  useEffect(() => { navigate("/login"); }, [navigate]);
  return null;
}