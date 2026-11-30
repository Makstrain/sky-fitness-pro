// src/utils/courseData.ts

// src/utils/courseData.ts

import card1 from '../assets/images/courses/card1.jpg';
import card2 from '../assets/images/courses/card2.jpg';
import card3 from '../assets/images/courses/card3.jpg';
import card4 from '../assets/images/courses/card4.jpg';
import card5 from '../assets/images/courses/card5.jpg';

export interface CourseVisual {
    title: string;
    bgColor: string;
    image: string;
    imageClass?: string;
}

export const courseVisuals: Record<string, CourseVisual> = {
    Yoga: {
        title: 'Йога',
        bgColor: '#FFC700',
        image: card1,
        imageClass: 'imageYoga',
    },
    Stretching: {
        title: 'Стретчинг',
        bgColor: '#2491D2',
        image: card2,
        imageClass: 'imageStretching',
    },
    Fitness: {
        title: 'Фитнес',
        bgColor: '#F7A012',
        image: card3,
        imageClass: 'imageFitness',
    },
    StepAirobic: {
        title: 'Степ-аэробика',
        bgColor: '#FF7E65',
        image: card4,
        imageClass: 'imageStep',
    },
    BodyFlex: {
        title: 'Бодифлекс',
        bgColor: '#7D458C',
        image: card5,
        imageClass: 'imageBodyflex',
    },
};

// Хелпер с фолбэком на йогу
export function getCourseVisual(nameEN: string): CourseVisual {
    return courseVisuals[nameEN] ?? courseVisuals.Yoga;
}