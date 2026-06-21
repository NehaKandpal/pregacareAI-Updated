import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Menu, X, HeartPulse } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const navLinks = [
        { name: 'Dashboard', path: '/dashboard' },
        { name: 'Profile', path: '/profile' },
        { name: 'Health Entry', path: '/health-entry' },
        { name: 'Reports', path: '/reports' },
        { name: 'Risk & Recs', path: '/risk' },
        { name: 'Insights', path: '/insights' },
        { name: 'Reminders', path: '/reminders' },
        { name: 'SOS', path: '/sos' },
    ];

    return (
        <nav className="bg-white shadow-sm border-b border-primary-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/dashboard" className="flex items-center text-primary-600 font-bold text-xl">
                            <HeartPulse className="mr-2 h-6 w-6" /> PregaCare AI
                        </Link>
                    </div>
                    <div className="hidden md:flex items-center space-x-4">
                        {navLinks.map(link => (
                            <Link key={link.name} to={link.path} className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium">
                                {link.name}
                            </Link>
                        ))}
                        <button onClick={handleLogout} className="ml-4 bg-primary-50 text-primary-600 border border-primary-200 hover:bg-primary-100 px-4 py-2 rounded-md text-sm font-medium transition">
                            Logout
                        </button>
                    </div>
                    <div className="flex items-center md:hidden">
                        <button onClick={() => setIsOpen(!isOpen)} className="text-gray-500 hover:text-primary-600 focus:outline-none">
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>
            
            {/* Mobile menu */}
            {isOpen && (
                <div className="md:hidden bg-white border-b border-gray-200">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navLinks.map(link => (
                            <Link 
                                key={link.name} 
                                to={link.path} 
                                onClick={() => setIsOpen(false)}
                                className="text-gray-600 hover:text-primary-600 block px-3 py-2 rounded-md text-base font-medium"
                            >
                                {link.name}
                            </Link>
                        ))}
                        <button onClick={handleLogout} className="w-full text-left text-primary-600 block px-3 py-2 rounded-md text-base font-medium">
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
