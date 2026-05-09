import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:3000/api/v1";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Employees CRUD
export const getEmployees = (params = {}) => api.get("/employees", { params });
export const getEmployee = (id) => api.get(`/employees/${id}`);
export const createEmployee = (data) => api.post("/employees", { employee: data });
export const updateEmployee = (id, data) => api.put(`/employees/${id}`, { employee: data });
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);

// Salary Insights
export const getSalaryStats = (country) => api.get("/employees/salary_stats", { params: { country } });
export const getAvgSalaryByTitle = (country, jobTitle) =>
  api.get("/employees/average_salary_by_title", { params: { country, job_title: jobTitle } });
export const getDepartmentStats = (country) => api.get("/employees/department_stats", { params: { country } });
export const getTopCountries = (limit = 10) => api.get("/employees/top_countries", { params: { limit } });

export default api;
