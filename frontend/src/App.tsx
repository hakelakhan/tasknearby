import { BrowserRouter } from 'react-router';
import  AppRoutes from './routes/AppRoutes';
import MapProvider from './shared/map/MapProvider';

function App() {
  return (
    <BrowserRouter>
      <MapProvider>
        <AppRoutes></AppRoutes>
      </MapProvider>
    </BrowserRouter>
  );
}

export default App
