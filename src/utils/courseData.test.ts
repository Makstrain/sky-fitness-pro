import { getCourseVisual, courseVisuals } from './courseData';

describe('courseData', () => {
    describe('courseVisuals', () => {
        it('содержит все 5 курсов', () => {
            expect(Object.keys(courseVisuals)).toHaveLength(5);
            expect(courseVisuals).toHaveProperty('Yoga');
            expect(courseVisuals).toHaveProperty('Stretching');
            expect(courseVisuals).toHaveProperty('Fitness');
            expect(courseVisuals).toHaveProperty('StepAirobic');
            expect(courseVisuals).toHaveProperty('BodyFlex');
        });

        it('у каждого курса есть title, bgColor, image, imageClass', () => {
            Object.values(courseVisuals).forEach((visual) => {
                expect(visual.title).toBeTruthy();
                expect(visual.bgColor).toMatch(/^#[0-9A-F]{6}$/i);
                expect(visual.image).toBeTruthy();
                expect(visual.imageClass).toBeTruthy();
            });
        });
    });

    describe('getCourseVisual', () => {
        it('возвращает визуал для Yoga', () => {
            const visual = getCourseVisual('Yoga');
            expect(visual.title).toBe('Йога');
            expect(visual.bgColor).toBe('#FFC700');
            expect(visual.imageClass).toBe('imageYoga');
        });

        it('возвращает визуал для каждого nameEN', () => {
            expect(getCourseVisual('Yoga').title).toBe('Йога');
            expect(getCourseVisual('Stretching').title).toBe('Стретчинг');
            expect(getCourseVisual('Fitness').title).toBe('Фитнес');
            expect(getCourseVisual('StepAirobic').title).toBe('Степ-аэробика');
            expect(getCourseVisual('BodyFlex').title).toBe('Бодифлекс');
        });

        it('возвращает фолбэк на Yoga для неизвестного nameEN', () => {
            const fallback = getCourseVisual('UnknownCourse');
            expect(fallback).toEqual(courseVisuals.Yoga);
        });

        it('возвращает фолбэк для пустой строки', () => {
            expect(getCourseVisual('')).toEqual(courseVisuals.Yoga);
        });
    });
});

/*
Что проверяет:

Все 5 курсов на месте.

У каждого есть обязательные поля (title, bgColor, image, imageClass).

bgColor — валидный hex.

getCourseVisual возвращает правильный визуал по nameEN.

Фолбэк на Yoga для неизвестного ключа.
*/