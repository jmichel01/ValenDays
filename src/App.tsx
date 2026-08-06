import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { ProtectedRoute } from './shared/components/ProtectedRoute';

// Phase 1 — original app (lazy loaded)
const Phase1App = lazy(() => import('./Phase1App'));

// Phase 2 — new features (lazy loaded for code splitting)
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RestrictedPage = lazy(() => import('./pages/RestrictedPage'));
const Phase2Layout = lazy(() => import('./pages/Phase2Layout'));
const Phase2Dashboard = lazy(() => import('./pages/Phase2Dashboard'));
const GalleryPage = lazy(() => import('./features/gallery/GalleryPage'));
const LettersPage = lazy(() => import('./features/letters/LettersPage'));
const CapsulePage = lazy(() => import('./features/capsule/CapsulePage'));
const BucketPage = lazy(() => import('./features/bucket/BucketPage'));
const GardenPage = lazy(() => import('./features/garden/GardenPage'));
const DailyReasonPage = lazy(() => import('./features/daily/DailyReasonPage'));
const SurprisesPage = lazy(() => import('./features/surprises/SurprisesPage'));
const SudokuPage = lazy(() => import('./features/sudoku/SudokuPage'));
const GoodMorningPage = lazy(() =>
  import('./features/greetings/GreetingPage').then((m) => ({ default: m.GoodMorningPage }))
);
const GoodNightPage = lazy(() =>
  import('./features/greetings/GreetingPage').then((m) => ({ default: m.GoodNightPage }))
);

// Loading fallback
const LoadingFallback = () => (
  <div className="min-h-screen bg-[#09090B] flex items-center justify-center">
    <motion.div
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    >
      <Heart className="text-rose-500 fill-rose-500" size={36} />
    </motion.div>
  </div>
);

const App: React.FC = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Phase 1 — original site */}
        <Route path="/" element={<Phase1App />} />

        {/* Phase 2 — auth pages */}
        <Route path="/fase2/login" element={<LoginPage />} />
        <Route path="/fase2/restrito" element={<RestrictedPage />} />

        {/* Phase 2 — protected */}
        <Route
          path="/fase2"
          element={
            <ProtectedRoute>
              <Phase2Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Phase2Dashboard />} />
          <Route path="galeria" element={<GalleryPage />} />
          <Route path="bucket" element={<BucketPage />} />
          <Route path="jardim" element={<GardenPage />} />
          <Route path="motivo" element={<DailyReasonPage />} />
          <Route path="surpresas" element={<SurprisesPage />} />
          <Route path="sudoku" element={<SudokuPage />} />
          <Route path="bom-dia" element={<GoodMorningPage />} />
          <Route path="boa-noite" element={<GoodNightPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default App;
