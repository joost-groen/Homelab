import React from 'react';

export const Privacy: React.FC = () => {
    return (
        <div className="container" style={{ padding: '4rem 0' }}>
            <h1 className="text-2xl font-bold mb-md">Privacy Policy</h1>
            <p className="mb-sm">Last updated: {new Date().toLocaleDateString()}</p>
            <div className="prose">
                <p className="mb-md">
                    At CinePrime, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your personal information.
                </p>
                <h2 className="text-xl font-bold mb-sm">Information We Collect</h2>
                <p className="mb-md">
                    We collect information you provide directly to us, such as when you create an account, update your profile, or contact us for support.
                </p>
                <h2 className="text-xl font-bold mb-sm">How We Use Your Information</h2>
                <p className="mb-md">
                    We use the information we collect to provide, maintain, and improve our services, to develop new ones, and to protect CinePrime and our users.
                </p>
            </div>
        </div>
    );
};
