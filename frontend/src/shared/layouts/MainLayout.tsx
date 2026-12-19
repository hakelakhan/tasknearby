
import {Outlet} from 'react-router';
import Header from '../components/Header/Header';

function MainLayout() {
    return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet /> {/* the current page renders here */}
      </main>
    </div>
  );

}
export default MainLayout;