import React from "react";
import logo from "../assets/logo.png";
import {Link} from "react-router-dom"

const Navbar = () => {
  return (
    <nav className="w-full bg-neutral-950 text-white px-6 py-3 flex items-center gap-10 border-b border-neutral-700">
      <Link to="/">
        <img 
            src={logo} 
            alt="logo" 
            className="h-7 w-7 object-contain"
        />
      </Link>

      <ul className="flex items-center gap-10 text-[18px] font-medium">
        <Link to="/problems">
          <li className="hover:text-gray-300 cursor-pointer">Problems</li>
        </Link>
        <Link to="/roadmap">
          <li className="hover:text-gray-300 cursor-pointer">Roadmap</li>
        </Link>
      </ul>
    </nav>
  );
};

export default Navbar;
