import React from "react";
import { Link } from "react-router-dom";
const Nav = () => { 
    return (    
        <nav className="bg-gray-800 p-4">       

            <div className="container mx-auto flex justify-between items-center">
                <div className="text-white text-lg font-bold">
                    <Link to="/">GitHub Repo Fetcher</Link>
                </div>
                <div>
                    <Link to="/" className="text-gray-300 hover:text-white px-3 py-2">Home</Link>
                    <Link to="/generate-tests" className="text-gray-300 hover:text-white px-3 py-2">test cases</Link>
                </div>
            </div>
        </nav>
    );
};

export default Nav;