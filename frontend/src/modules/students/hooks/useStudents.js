import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createStudent,
  fetchStudentById,
  fetchStudents,
  importStudents,
  updateStudent,
  validateStudentImport,
} from "@/modules/students/services/studentService";

export const studentKeys = {
  all: ["students"],
  lists: () => [...studentKeys.all, "list"],
  list: (filters) => [...studentKeys.lists(), filters],
  details: () => [...studentKeys.all, "detail"],
  detail: (id) => [...studentKeys.details(), id],
};

export function useStudents(filters, options = {}) {
  return useQuery({
    queryKey: studentKeys.list(filters),
    queryFn: () => fetchStudents(filters),
    placeholderData: (previous) => previous,
    ...options,
  });
}

export function useStudent(id) {
  return useQuery({
    queryKey: studentKeys.detail(id),
    queryFn: () => fetchStudentById(id),
    enabled: Boolean(id),
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
    },
  });
}

export function useUpdateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStudent,
    onSuccess: (student) => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: studentKeys.detail(student._id) });
    },
  });
}

export function useValidateStudentImport() {
  return useMutation({ mutationFn: validateStudentImport });
}

export function useImportStudents() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: importStudents,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentKeys.lists() });
    },
  });
}
