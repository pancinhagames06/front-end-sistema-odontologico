import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './providers/ThemeProvider.jsx';
import { DataProvider } from './providers/DataProvider.jsx';
import { AuthProvider } from './providers/AuthProvider.jsx';
import { AppRoutes } from './router.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </DataProvider>
    </ThemeProvider>
  );
}
