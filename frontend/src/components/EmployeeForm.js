import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box, Typography, TextField, Button, Paper, Grid, MenuItem,
  Alert, CircularProgress
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { createEmployee, updateEmployee, getEmployee } from "../services/api";

const COUNTRIES = ["India", "USA", "UK", "Germany", "Canada", "Australia", "Japan", "France", "Brazil", "Singapore"];
const DEPARTMENTS = ["Engineering", "Product", "Design", "Data", "DevOps", "QA", "HR", "Finance", "Marketing"];
const JOB_TITLES = [
  "Software Engineer", "Senior Software Engineer", "Staff Engineer",
  "Product Manager", "Senior Product Manager", "Designer", "Senior Designer",
  "Data Analyst", "Data Scientist", "DevOps Engineer", "QA Engineer",
  "Engineering Manager", "HR Manager", "Finance Analyst", "Marketing Manager"
];
const EMPLOYMENT_TYPES = [
  { value: "full_time", label: "Full Time" },
  { value: "part_time", label: "Part Time" },
  { value: "contract", label: "Contract" },
  { value: "intern", label: "Intern" },
];

const initialState = {
  full_name: "", email: "", job_title: "", department: "",
  country: "", salary: "", date_of_joining: "", employment_type: "full_time"
};

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      getEmployee(id).then((res) => {
        const emp = res.data;
        setForm({
          full_name: emp.full_name, email: emp.email, job_title: emp.job_title,
          department: emp.department, country: emp.country, salary: emp.salary,
          date_of_joining: emp.date_of_joining, employment_type: emp.employment_type,
        });
        setFetching(false);
      }).catch(() => { navigate("/employees"); });
    }
  }, [id, isEdit, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors([]);
    try {
      if (isEdit) {
        await updateEmployee(id, form);
      } else {
        await createEmployee(form);
      }
      navigate("/employees");
    } catch (err) {
      setErrors(err.response?.data?.errors || ["Something went wrong"]);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}><CircularProgress /></Box>;

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/employees")} sx={{ mb: 2 }}>
        Back to Employees
      </Button>
      <Typography variant="h4" fontWeight={700} mb={3}>
        {isEdit ? "Edit Employee" : "Add New Employee"}
      </Typography>

      {errors.length > 0 && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errors.map((e, i) => <div key={i}>{e}</div>)}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Full Name" name="full_name" value={form.full_name}
                onChange={handleChange} required />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Email" name="email" type="email" value={form.email}
                onChange={handleChange} required />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Job Title" name="job_title" value={form.job_title}
                onChange={handleChange} required>
                {JOB_TITLES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Department" name="department" value={form.department}
                onChange={handleChange} required>
                {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Country" name="country" value={form.country}
                onChange={handleChange} required>
                {COUNTRIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Salary" name="salary" type="number" value={form.salary}
                onChange={handleChange} required inputProps={{ min: 1 }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Date of Joining" name="date_of_joining" type="date"
                value={form.date_of_joining} onChange={handleChange} required InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth select label="Employment Type" name="employment_type"
                value={form.employment_type} onChange={handleChange} required>
                {EMPLOYMENT_TYPES.map((t) => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <Button type="submit" variant="contained" size="large" startIcon={<SaveIcon />}
                disabled={loading} sx={{ mt: 1 }}>
                {loading ? "Saving..." : isEdit ? "Update Employee" : "Create Employee"}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
}
