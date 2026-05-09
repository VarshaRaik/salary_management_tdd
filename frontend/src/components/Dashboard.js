import React, { useEffect, useState } from "react";
import { Grid, Card, CardContent, Typography, Box, CircularProgress } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import PublicIcon from "@mui/icons-material/Public";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { getEmployees, getTopCountries } from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [topCountries, setTopCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [empRes, countryRes] = await Promise.all([
          getEmployees({ per_page: 1 }),
          getTopCountries(10),
        ]);
        setStats({ totalEmployees: empRes.data.meta.total_count });
        setTopCountries(
          countryRes.data.map((c) => ({
            country: c.country,
            avg_salary: parseFloat(c.avg_salary),
            employee_count: c.employee_count,
          }))
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}><CircularProgress /></Box>;

  const cards = [
    { title: "Total Employees", value: stats?.totalEmployees || 0, icon: <PeopleIcon fontSize="large" />, color: "#1565c0" },
    { title: "Countries", value: topCountries.length, icon: <PublicIcon fontSize="large" />, color: "#2e7d32" },
    { title: "Highest Avg Salary", value: topCountries[0] ? `${topCountries[0].country}` : "N/A", icon: <TrendingUpIcon fontSize="large" />, color: "#f57c00" },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} mb={3}>Dashboard</Typography>
      <Grid container spacing={3} mb={4}>
        {cards.map((card) => (
          <Grid item xs={12} sm={4} key={card.title}>
            <Card sx={{ borderLeft: `5px solid ${card.color}` }}>
              <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box sx={{ color: card.color }}>{card.icon}</Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">{card.title}</Typography>
                  <Typography variant="h5" fontWeight={700}>{card.value}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h6" fontWeight={600} mb={2}>Top Countries by Average Salary</Typography>
      <Card>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topCountries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="country" />
              <YAxis />
              <Tooltip formatter={(v) => v.toLocaleString()} />
              <Bar dataKey="avg_salary" fill="#1565c0" name="Avg Salary" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
