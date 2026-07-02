import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import './Header.css';

export const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="container flex items-center justify-between">
        <Link to="/" className="logo text-xl">
          Cine<span className="text-accent">Prime</span>
        </Link>

        <nav className="nav flex gap-md">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>Home</NavLink>
          <NavLink to="/movies" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Movies</NavLink>
          <NavLink to="/tv" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>TV Shows</NavLink>
          <NavLink to="/upcoming" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Upcoming</NavLink>
        </nav>

        <div className="actions flex gap-md items-center">
          <button className="search-btn" aria-label="Search">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
          <button className="profile-btn">
            <div className="avatar"></div>
          </button>
        </div>
      </div>
    </header>
  );
};
