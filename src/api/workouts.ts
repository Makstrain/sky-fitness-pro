import { api } from './client';
import type { Workout } from './types';

export function getWorkout(workoutId: string): Promise<Workout> {
    return api.get<Workout>(`/workouts/${workoutId}`);
}