import { api } from './client';
import type { UserProfile } from './types';

export function getMe(): Promise<UserProfile> {
    return api.get<UserProfile>('/users/me');
}

export function addCourseToUser(courseId: string): Promise<{ message: string }> {
    return api.post<{ message: string }>('/users/me/courses', { courseId });
}

export function removeCourseFromUser(courseId: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/users/me/courses/${courseId}`);
}