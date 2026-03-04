import React from 'react';

function Contact() {
    return (
        <div className="animate-fade-in">
            <h1 className="hero-title">Contact Details</h1>
            <div className="grid" style={{ marginTop: '2rem' }}>
                <div className="card">
                    <h3>Support Team</h3>
                    <p className="subtitle" style={{ marginTop: '1rem' }}>
                        For any issues or feature requests, feel free to reach out to our team.
                    </p>
                    <div style={{ marginTop: '1.5rem' }}>
                        <p className="label">Email:</p>
                        <a
                            href="mailto:harsha@triExp.com"
                            style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none', transition: 'var(--transition)' }}
                            onMouseOver={(e) => e.target.style.filter = 'brightness(1.2)'}
                            onMouseOut={(e) => e.target.style.filter = 'none'}
                        >
                            harsha@triExp.com
                        </a>
                    </div>
                </div>

                <div className="card">
                    <h3>Location</h3>
                    <p className="subtitle" style={{ marginTop: '1rem' }}>
                        Our main office is located at Bangalore.
                    </p>
                    <div style={{ marginTop: '1.5rem' }}>
                        <p className="label">Address:</p>
                        <p style={{ color: 'white', fontWeight: 600 }}>RV College of Engineering, Bangalore, India</p>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: '2rem' }}>
                <h3>Feedback</h3>
                <p className="subtitle" style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
                    We'd love to hear your thoughts on how we can improve TriExp.
                </p>
                <form>
                    <div className="form-group">
                        <textarea className="input" style={{ height: '120px', resize: 'none' }} placeholder="Your feedback here..."></textarea>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={() => alert('Feedback submitted! Thank you for your input!')}>
                        Submit Feedback
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Contact;
