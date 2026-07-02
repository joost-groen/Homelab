import React from 'react';

export const Contact: React.FC = () => {
    return (
        <div className="container" style={{ padding: '4rem 0' }}>
            <h1 className="text-2xl font-bold mb-md">Contact Us</h1>
            <p className="mb-lg">Have questions or feedback? We'd love to hear from you.</p>

            <form className="contact-form" style={{ maxWidth: '600px' }} onSubmit={(e) => e.preventDefault()}>
                <div className="form-group mb-md">
                    <label className="block mb-sm">Name</label>
                    <input type="text" className="w-full p-sm rounded bg-dark-light border border-gray-700" placeholder="Your Name" />
                </div>
                <div className="form-group mb-md">
                    <label className="block mb-sm">Email</label>
                    <input type="email" className="w-full p-sm rounded bg-dark-light border border-gray-700" placeholder="your@email.com" />
                </div>
                <div className="form-group mb-md">
                    <label className="block mb-sm">Message</label>
                    <textarea className="w-full p-sm rounded bg-dark-light border border-gray-700" rows={5} placeholder="How can we help?"></textarea>
                </div>
                <button className="btn btn-primary">Send Message</button>
            </form>
        </div>
    );
};
