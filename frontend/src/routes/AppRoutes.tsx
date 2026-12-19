
import {Routes, Route} from "react-router"
import LoginPage from "../screens/public/LoginPage";

function AppRoutes() {
    return (
        <Routes>
            <Route path = "/" element={<LoginPage />} />
        </Routes>

    )
    
    ;

}
export default AppRoutes;