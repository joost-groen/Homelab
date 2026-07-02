import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export const Footer: React.FC = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content flex justify-between items-center">
                    <div className="footer-logo text-lg">
                        Cine<span className="text-accent">Prime</span>
                    </div>
                    <div className="footer-links flex gap-md">
                        <Link to="/tickets" className="text-sm">Tickets</Link>
                        <Link to="/privacy" className="text-sm">Privacy Policy</Link>
                        <Link to="/terms" className="text-sm">Terms of Service</Link>
                        <Link to="/contact" className="text-sm">Contact</Link>
                        <Link to="/admin" className="text-sm">Admin</Link>
                    </div>
                    <div className="copyright text-sm">
                        &copy; {new Date().getFullYear()} CinePrime. All rights reserved.
                    </div>
                </div>
            </div>
        </footer>
    );
};
