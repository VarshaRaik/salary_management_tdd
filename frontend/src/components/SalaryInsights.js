import React, { useState } from "react";
import {
  Box, Typography, Card, CardContent, Grid, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  CircularProgress, Alert, Chip
} from "@mui/material";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { getSalaryStats, getAvgSalaryByTitle, getDepartmentStats } from "../services/api";

const COUNTRIES = ["India", "USA", "UK", "Germany", "Canada", "Australia", "Japan", "France", "Brazil", "Singapore"];
const JOB_TITLES = [
  "Software Engineer", "Senior Software Engineer", "Staff Engineer",
  "Product Manager", "Senior Product Manager", "Designer", "Senior Designer",
  "Data Analyst", "Data Scientist", "DevOps Engineer", "QA Engineer",
  "Engineering Manager", "HR Manager", "Finance Analyst", "Marketing Manager"
];
const COLORS = ["#1565c0", "#2e7d32", "#f57c00", "#d32f2f", "#7b1fa2", "#00838f", "#4e342e", "#546e7a", "#e91e63"];

export default function SalaryInsights() {
  const [country, setCountry] = useState("India");
  const [jobTitle, setJobTitle] = useState("Software Engineer");
  const [salaryStats, setSalaryStats] = useState(null);
  const [titleAvg, setTitleAvg] = useState(null);
  const [deptStats, setDeptStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchInsights = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, titleRes, deptRes] = await Promise.all([
        getSalaryStats(country),
        getAvgSalaryByTitle(country, jobTitle),
        getDepartmentStats(country),
      ]);
      setSalaryStats(statsRes.data);
      setTitleAvg(titleRes.data);
      setDeptStats(
        deptRes.data.map((d) => ({
          department: d.department,
          employee_count: d.employee_count,
          min_salary: parseFloat(d.min_salary),
          max_salary: parseFloat(d.max_salary),
          avg_salary: parseFloat(d.avg_salary),
        }))
      );
    } catch (err) {
      setError("Failed to fetch insights. Try a different selection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} mb={3}>Salary Insights</Typography>

      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
        <TextField select size="small" label="Country" value={country}
          onChange={(e) => setCountry(e.target.value)} sx={{ minWidth: 180 }}>
          {COUNTRIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Job Title" value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)} sx={{ minWidth: 220 }}>
          {JOB_TITLES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
        </TextField>
        <Button variant="contained" onClick={fetchInsights} disabled={loading}>
          {loading ? <CircularProgress size={24} /> : "Get Insights"}
        </Button>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {salaryStats && (
        <>
          <Typography variant="h6" fontWeight={600} mb={2}>
            Salary Overview — {salaryStats.country} ({salaryStats.count} employees)
          </Typography>
          <Grid container spacing={2} mb={3}>
            {[
              { label: "Minimum", value: salaryStats.min, color: "#d32f2f" },
              { label: "Maximum", value: salaryStats.max, color: "#2e7d32" },
              { label: "Average", value: salaryStats.avg, color: "#1565c0" },
            ].map((s) => (
              <Grid item xs={12} sm={4} key={s.label}>
                <Card sx={{ borderTop: `4px solid ${s.color}` }}>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">{s.label} Salary</Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {parseFloat(s.value).toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      {titleAvg && (
        <Card sx={{ mb: 3, borderLeft: "5px solid #f57c00" }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Average Salary for <Chip label={titleAvg.job_title} size="small" /> in {titleAvg.country}
            </Typography>
            <Typography variant="h4" fontWeight={700} color="primary">
              {parseFloat(titleAvg.average_salary).toLocaleString()}
            </Typography>
          </CardContent>
        </Card>
      )}

      {deptStats.length > 0 && (
        <>
          <Typography variant="h6" fontWeight={600} mb={2}>Department-wise Breakdown</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <Card>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={deptStats}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="department" angle={-25} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip formatter={(v) => v.toLocaleString()} />
                      <Bar dataKey="avg_salary" fill="#1565c0" name="Avg Salary" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="min_salary" fill="#d32f2f" name="Min Salary" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="max_salary" fill="#2e7d32" name="Max Salary" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={5}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" mb={1}>Employee Distribution</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={deptStats} dataKey="employee_count" nameKey="department" cx="50%" cy="50%"
                        outerRadius={100} label={({ department, percent }) => `${department} ${(percent * 100).toFixed(0)}%`}>
                        {deptStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <TableContainer component={Paper} sx={{ mt: 3 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                  <TableCell><b>Department</b></TableCell>
                  <TableCell align="right"><b>Employees</b></TableCell>
                  <TableCell align="right"><b>Min Salary</b></TableCell>
                  <TableCell align="right"><b>Max Salary</b></TableCell>
                  <TableCell align="right"><b>Avg Salary</b></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {deptStats.map((d) => (
                  <TableRow key={d.department} hover>
                    <TableCell>{d.department}</TableCell>
                    <TableCell align="right">{d.employee_count}</TableCell>
                    <TableCell align="right">{d.min_salary.toLocaleString()}</TableCell>
                    <TableCell align="right">{d.max_salary.toLocaleString()}</TableCell>
                    <TableCell align="right">{d.avg_salary.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Box>
  );
}
