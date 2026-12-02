import { api } from './client';
import type { WorkoutProgress } from './types';

export function getWorkoutProgress(
    courseId: string,
    workoutId: string,
): Promise<WorkoutProgress> {
    return api.get<WorkoutProgress>('/users/me/progress', {
        params: { courseId, workoutId },
    });
}

export function saveWorkoutProgress(
    courseId: string,
    workoutId: string,
    progressData: number[],
): Promise<{ message?: string }> {
    return api.patch<{ message?: string }>(
        `/courses/${courseId}/workouts/${workoutId}`,
        { progressData },
    );
}

export function resetWorkoutProgress(
    courseId: string,
    workoutId: string,
): Promise<{ message: string }> {
    return api.delete<{ message: string }>(
        `/courses/${courseId}/workouts/${workoutId}/reset`,
    );
}
export interface CourseProgress {
    courseId: string;
    courseCompleted: boolean;
    workoutsProgress: {
        workoutId: string;
        workoutCompleted: boolean;
        progressData?: number[];
    }[];
}

export function getCourseProgress(courseId: string): Promise<CourseProgress> {
    return api.get<CourseProgress>('/users/me/progress', {
        params: { courseId },
    });
}