import { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DashboardView } from './components/dashboard/DashboardView';
import { PickerView } from './components/picker/PickerView';

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen" style={{ backgroundColor: '#F8F9FC' }} />}>
        <Routes>
          <Route path="/" element={<DashboardView />} />
          <Route path="/templates" element={<PickerView />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
