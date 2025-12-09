// import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

// import { queryClient } from '@/lib/api/config';
// import { touristDestinationsService } from '@/lib/api/services/superadmin/tourist-destinations.service';
// import type { ClassCreateRequestDto, ClassUpdateRequestDto } from '@/types/api';
// import type {
//   ClassListQueryParams,
//   PaginationQueryParams,
//   StudentListQueryParams,
//   TeacherListQueryParams,
// } from '@/types/api-pagination';

// // Class hooks
// export const useClassesOverview = () => {
//   return useQuery({
//     queryKey: ['classes', 'overview'],
//     queryFn: () => classesService.getOverview(),
//   });
// };

// export const useClass = (id: string) => {
//   return useQuery({
//     queryKey: ['class', id],
//     queryFn: () => classesService.getById(id),
//     enabled: !!id,
//   });
// };

// export const useClasses = (params: ClassListQueryParams, options?: { enabled?: boolean }) => {
//   return useQuery({
//     queryKey: ['classes', params],
//     queryFn: () => classesService.getList(params),
//     enabled: options?.enabled ?? true,
//     placeholderData: keepPreviousData,
//   });
// };

// export const useCreateClass = () => {
//   return useMutation({
//     mutationFn: (data: ClassCreateRequestDto) => classesService.create(data),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['classes'] });
//       queryClient.invalidateQueries({ queryKey: ['tenant'] });
//     },
//   });
// };

// export const useUpdateClass = () => {
//   return useMutation({
//     mutationFn: ({ id, data }: { id: string; data: ClassUpdateRequestDto }) => classesService.update(id, data),
//     onSuccess: (_, { id }) => {
//       queryClient.invalidateQueries({ queryKey: ['classes'] });
//       queryClient.invalidateQueries({ queryKey: ['class', id] });
//       queryClient.invalidateQueries({ queryKey: ['tenant'] });
//     },
//   });
// };

// export const useDeleteClass = () => {
//   return useMutation({
//     mutationFn: (id: string) => classesService.deleteClass(id),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['classes'] });
//       queryClient.invalidateQueries({ queryKey: ['tenant'] });
//     },
//   });
// };

// export const useCanDeleteClass = () => {
//   return useMutation({
//     mutationFn: (id: string) => classesService.canDelete(id),
//   });
// };

// export const useClassTeachers = (id: string, params: ClassListQueryParams, options?: { enabled?: boolean }) => {
//   return useQuery({
//     queryKey: ['class', id, 'teachers', params],
//     queryFn: () => classesService.getClassTeachers(id, params),
//     enabled: options?.enabled ?? true,
//     placeholderData: keepPreviousData,
//   });
// };

// export const useClassTeachersAssignable = (id: string, params: TeacherListQueryParams) => {
//   return useQuery({
//     queryKey: ['class', id, 'teachers-assignable', params],
//     queryFn: () => classesService.getClassTeachersAssignable(id, params),
//     placeholderData: keepPreviousData,
//   });
// };

// export const useClassStudents = (id: string, params: StudentListQueryParams, options?: { enabled?: boolean }) => {
//   return useQuery({
//     queryKey: ['class', id, 'students', params],
//     queryFn: () => classesService.getClassStudents(id, params),
//     enabled: options?.enabled ?? true,
//     placeholderData: keepPreviousData,
//   });
// };

// export const useClassStudentsAssignable = (id: string, params: StudentListQueryParams) => {
//   return useQuery({
//     queryKey: ['class-students-assignable', id, params],
//     queryFn: () => classesService.getClassStudentsAssignable(id, params),
//     placeholderData: keepPreviousData,
//   });
// };

// export const useActivateClass = () => {
//   return useMutation({
//     mutationFn: (id: string) => classesService.activate(id),
//     onSuccess: (_, id) => {
//       queryClient.invalidateQueries({ queryKey: ['classes'] });
//       queryClient.invalidateQueries({ queryKey: ['class', id] });
//       queryClient.invalidateQueries({ queryKey: ['tenant'] });
//     },
//   });
// };

// export const useSuspendClass = () => {
//   return useMutation({
//     mutationFn: (id: string) => classesService.suspend(id),
//     onSuccess: (_, id) => {
//       queryClient.invalidateQueries({ queryKey: ['classes'] });
//       queryClient.invalidateQueries({ queryKey: ['class', id] });
//       queryClient.invalidateQueries({ queryKey: ['tenant'] });
//     },
//   });
// };

// export const useClassCourses = (id: string, params: PaginationQueryParams, options?: { enabled?: boolean }) => {
//   return useQuery({
//     queryKey: ['class-courses', id, params],
//     queryFn: () => classesService.getClassCourses(id, params),
//     enabled: options?.enabled ?? true,
//     placeholderData: keepPreviousData,
//   });
// };

// export const useClassCoursesAssignable = (
//   id: string,
//   params: PaginationQueryParams,
//   options?: { enabled?: boolean },
// ) => {
//   return useQuery({
//     queryKey: ['class-courses-assignable', id, params],
//     queryFn: () => classesService.getClassCoursesAssignable(id, params),
//     enabled: options?.enabled ?? true,
//     placeholderData: keepPreviousData,
//   });
// };
