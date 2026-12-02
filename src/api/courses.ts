import { api } from './client';
import type { Workout } from './types';

export function getCourseWorkouts(courseId: string): Promise<Workout[]> {
    return api.get<Workout[]>(`/courses/${courseId}/workouts`);
}