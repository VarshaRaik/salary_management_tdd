import React from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import {
  AppBar, Toolbar, Typography, Box, CssBaseline, Drawer, List,
  ListItem, ListItemButton, ListItemIcon, ListItemText, ThemeProvider, createTheme
} from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import InsightsIcon from "@mui/icons-material/Insights";
import DashboardIcon from "@mui/icons-material/Dashboard";
import EmployeeList from "./components/EmployeeList";
import EmployeeForm from "./components/EmployeeForm";
import SalaryInsights from "./components/SalaryInsights";
import Dashboard from "./components/Dashboard";

const drawerWidth = 240;

const theme = createTheme({
  palette: {
    primary: { main: "#1565c0" },
    secondary: { main: "#f57c00" },
    background: { default: "#f5f7fa" },
  },
  typography: { fontFamily: "'Segoe UI', Roboto, sans-serif" },
});

const navItems = [
  { text: "Dashboard", icon: <DashboardIcon />, path: "/" },
  { text: "Employees", icon: <PeopleIcon />, path: "/employees" },
  { text: "Salary Insights", icon: <InsightsIcon />, path: "/insights" },
];

function NavContent() {
  const location = useLocation();
  return (
    <List>
      {navItems.map((item) => (
        <ListItem key={item.text} disablePadding>
          <ListItemButton
            component={Link}
            to={item.path}
            selected={location.pathname === item.path}
          >
            <ListItemIcon sx={{ color: location.pathname === item.path ? "primary.main" : "inherit" }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: "flex" }}>
          <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
            <Toolbar>
              <Typography variant="h6" noWrap sx={{ fontWeight: 700 }}>
                💼 Salary Management Tool
              </Typography>
            </Toolbar>
          </AppBar>
          <Drawer
            variant="permanent"
            sx={{
              width: drawerWidth,
              "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
            }}
          >
            <Toolbar />
            <NavContent />
          </Drawer>
          <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8, minHeight: "100vh" }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/employees" element={<EmployeeList />} />
              <Route path="/employees/new" element={<EmployeeForm />} />
              <Route path="/employees/:id/edit" element={<EmployeeForm />} />
              <Route path="/insights" element={<SalaryInsights />} />
            </Routes>
          </Box>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
