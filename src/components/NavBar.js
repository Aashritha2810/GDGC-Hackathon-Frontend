
import { Link } from "react-router-dom";

function NavBar() {
  return (
    <nav className="flex items-center justify-between py-4 px-8 bg-blue-50">
      <div className="font-bold text-2xl text-blue-700">Healthcare Hub</div>
      <div className="space-x-6">
        <Link to="/" className="hover:text-blue-600">Home</Link>
        <Link to="/dashboard" className="hover:text-blue-600">Dashboard</Link> 
      </div>
    </nav>
  );
}

export default NavBar;
