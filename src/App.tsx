// src/App.tsx
import { Routes, Route } from 'react-router-dom';
import { Courses } from './pages/Courses/Courses';
import { CourseDetail } from './pages/CourseDetail/CourseDetail';
import { Profile } from './pages/Profile/Profile';
import { Workout } from './pages/Workout/Workout';
import { ScrollToTop } from './components/ScrollToTop';

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Courses />} />
        <Route path="/course/:id" element={<CourseDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/course/:courseId/workout/:workoutId" element={<Workout />} />
      </Routes>
    </>
  );
}

export default App;