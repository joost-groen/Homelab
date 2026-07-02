import React from 'react';

export const Terms: React.FC = () => {
    return (
        <div className="container" style={{ padding: '4rem 0' }}>
            <h1 className="text-2xl font-bold mb-md">Terms of Service</h1>
            <p className="mb-sm">Last updated: {new Date().toLocaleDateString()}</p>
            <div className="prose">
                <p className="mb-md">
                    Welcome to CinePrime. By using our website, you agree to these Terms of Service.
                </p>
                <h2 className="text-xl font-bold mb-sm">Use of Service</h2>
                <p className="mb-md">
                    You must follow any policies made available to you within the Services. You may not misuse our Services.
                </p>
                <h2 className="text-xl font-bold mb-sm">Content</h2>
                <p className="mb-md">
                    Our Services display some content that is not CinePrime's. This content is the sole responsibility of the entity that makes it available.
                </p>
            </div>
        </div>
    );
};
