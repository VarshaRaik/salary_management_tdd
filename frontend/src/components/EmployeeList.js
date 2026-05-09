import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box, Typography, Button, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, IconButton, TablePagination,
  Chip, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, Select,
  InputLabel, FormControl, InputAdornment, Alert, Snackbar
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import { getEmployees, deleteEmployee } from "../services/api";

const COUNTRIES = ["", "India", "USA", "UK", "Germany", "Canada", "Australia", "Japan", "France", "Brazil", "Singapore"];

export default function EmployeeList() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [meta, setMeta] = useState({ total_count: 0, total_pages: 0 });
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(25);
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [deleteDialog, setDeleteDialog] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const fetchEmployees = useCallback(async () => {
    try {
      const params = { page: page + 1, per_page: perPage };
      if (search) params.search = search;
      if (country) params.country = country;
      const res = await getEmployees(params);
      setEmployees(res.data.employees);
      setMeta(res.data.meta);
    } catch (err) {
      console.error(err);
    }
  }, [page, perPage, search, country]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleDelete = async () => {
    try {
      await deleteEmployee(deleteDialog);
      setDeleteDialog(null);
      setSnackbar({ open: true, message: "Employee deleted successfully", severity: "success" });
      fetchEmployees();
    } catch {
      setSnackbar({ open: true, message: "Failed to delete", severity: "error" });
    }
  };

  const employmentColor = (type) => {
    const colors = { full_time: "success", part_time: "info", contract: "warning", intern: "secondary" };
    return colors[type] || "default";
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Employees</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate("/employees/new")}>
          Add Employee
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 2, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          size="small" placeholder="Search by name..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
          sx={{ minWidth: 250 }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Country</InputLabel>
          <Select value={country} label="Country" onChange={(e) => { setCountry(e.target.value); setPage(0); }}>
            {COUNTRIES.map((c) => <MenuItem key={c} value={c}>{c || "All Countries"}</MenuItem>)}
          </Select>
        </FormControl>
        <Chip label={`${meta.total_count} employees`} color="primary" variant="outlined" sx={{ alignSelf: "center" }} />
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
              <TableCell><b>Name</b></TableCell>
              <TableCell><b>Email</b></TableCell>
              <TableCell><b>Job Title</b></TableCell>
              <TableCell><b>Department</b></TableCell>
              <TableCell><b>Country</b></TableCell>
              <TableCell align="right"><b>Salary</b></TableCell>
              <TableCell><b>Type</b></TableCell>
              <TableCell align="center"><b>Actions</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {employees.map((emp) => (
              <TableRow key={emp.id} hover>
                <TableCell>{emp.full_name}</TableCell>
                <TableCell>{emp.email}</TableCell>
                <TableCell>{emp.job_title}</TableCell>
                <TableCell>{emp.department}</TableCell>
                <TableCell>{emp.country}</TableCell>
                <TableCell align="right">{parseFloat(emp.salary).toLocaleString()}</TableCell>
                <TableCell>
                  <Chip label={emp.employment_type} size="small" color={employmentColor(emp.employment_type)} />
                </TableCell>
                <TableCell align="center">
                  <IconButton size="small" color="primary" onClick={() => navigate(`/employees/${emp.id}/edit`)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteDialog(emp.id)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div" count={meta.total_count} page={page} rowsPerPage={perPage}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={(e) => { setPerPage(parseInt(e.target.value)); setPage(0); }}
          rowsPerPageOptions={[10, 25, 50, 100]}
        />
      </TableContainer>

      <Dialog open={!!deleteDialog} onClose={() => setDeleteDialog(null)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this employee?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
