import * as XLSX from "xlsx";
import { apiRequest, API_BASE_URL, getAuthToken } from "@/services/api";
import { STUDENT_IMPORT_HEADERS } from "@/modules/students/validations/studentSchema";

const uploadRequest = async (endpoint, formData) => {
  const token = getAuthToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers,
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    error.errors = data.errors || [];
    throw error;
  }
  return data;
};

export const fetchStudents = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  clientId = "",
  programId = "",
}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search) params.append("search", search);
  if (status) params.append("status", status);
  if (clientId) params.append("clientId", clientId);
  if (programId) params.append("programId", programId);

  const response = await apiRequest(`/students?${params.toString()}`);
  return response.data;
};

export const fetchStudentById = async (id) => {
  const response = await apiRequest(`/students/${id}`);
  return response.data.student;
};

export const createStudent = async (payload) => {
  const response = await apiRequest("/students", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.student;
};

export const updateStudent = async ({ id, payload }) => {
  const response = await apiRequest(`/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return response.data.student;
};

export const validateStudentImport = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await uploadRequest("/students/import/validate", formData);
  return response.data;
};

export const importStudents = async (rows) => {
  const response = await apiRequest("/students/import", {
    method: "POST",
    body: JSON.stringify({ rows }),
  });
  return response.data;
};

export const downloadStudentImportTemplate = () => {
  const worksheet = XLSX.utils.aoa_to_sheet([STUDENT_IMPORT_HEADERS]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
  XLSX.writeFile(workbook, "student-import-template.xlsx");
};
