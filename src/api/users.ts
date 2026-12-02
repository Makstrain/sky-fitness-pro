// src/api/users.ts
import { api } from './client';
import type { UserProfile } from './types';

interface MeResponse {
    user: UserProfile & {
        _id?: string;
        password?: string;
        courseProgress?: unknown[];
        createdAt?: string;
        updatedAt?: string;
        __v?: number;
    };
}

export async function getMe(): Promise<UserProfile> {
    const data = await api.get<MeResponse>('/users/me');
    return data.user;
}

export function addCourseToUser(courseId: string): Promise<{ message: string }> {
    return api.post<{ message: string }>('/users/me/courses', { courseId });
}

export function removeCourseFromUser(courseId: string): Promise<{ message: string }> {
    return api.delete<{ message: string }>(`/users/me/courses/${courseId}`);
}