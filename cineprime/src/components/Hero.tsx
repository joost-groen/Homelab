import React from 'react';
import { Link } from 'react-router-dom';
import './Hero.css';

interface HeroProps {
    onStartExploring: () => void;
    secondarySlot?: React.ReactNode;
}

export const Hero: React.FC<HeroProps> = ({ onStartExploring, secondarySlot }) => {
    return (
        <section className="hero">
            <div className="hero-background">
                <div className="overlay"></div>
                {/* Placeholder for a real image or dynamic content */}
                <img
                    src="https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=2070&auto=format&fit=crop"
                    alt="Cinema Background"
                    className="hero-image"
                />
            </div>

            <div className="container hero-content">
                <div className={`hero-grid ${secondarySlot ? 'hero-grid--split' : ''}`}>
                    <div className="hero-panel section-card">
                        <p className="section-eyebrow">The Future of Cinema</p>
                        <h1 className="hero-title">
                            Your guide to <span className="text-gold">Upcoming Releases</span>
                        </h1>
                        <p className="hero-subtitle">
                            Discover the most anticipated movies and shows arriving soon at a theater near you.
                        </p>
                        <div className="hero-actions">
                            <button className="ui-btn ui-btn-primary" onClick={onStartExploring}>Start exploring</button>
                            <Link to="/upcoming" className="ui-btn ui-btn-secondary">Upcoming</Link>
                        </div>
                    </div>
                    {secondarySlot && (
                        <div className="hero-secondary section-card">
                            {secondarySlot}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
