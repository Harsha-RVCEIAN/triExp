import React, { useState } from 'react';

function Home({ trips, onAddTrip, onImportTrip, onDeleteTrip, onOpenTrip }) {
    const [newTripName, setNewTripName] = useState('');
    const [importCode, setImportCode] = useState('');
    const [showAdd, setShowAdd] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (newTripName.trim()) {
            onAddTrip(newTripName);
            setNewTripName('');
            setShowAdd(false);
        }
    };

    const handleImport = (e) => {
        e.preventDefault();
        if (importCode.trim()) {
            const success = onImportTrip(importCode.trim());
            if (success) {
                setImportCode('');
                setShowAdd(false);
            }
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="header-row">
                <div>
                    <h1 className="hero-title">Your Trips</h1>
                    <p className="subtitle">Manage and split your travel expenses easily.</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowAdd(true)}
                >
                    + New / Import Trip
                </button>
            </div>

            {showAdd && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in" style={{ maxWidth: '600px' }}>
                        <div style={{ marginBottom: '2.5rem', paddingBottom: '2.5rem', borderBottom: '2px dashed #ccc' }}>
                            <h2 style={{ fontVariant: 'small-caps', marginBottom: '1rem' }}>Start Fresh Ledger</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="label">Trip Name (e.g., Manali 2024)</label>
                                    <input
                                        className="input"
                                        value={newTripName}
                                        onChange={(e) => setNewTripName(e.target.value)}
                                        placeholder="Where are you going?"
                                    />
                                    <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>Create Trip</button>
                                </div>
                            </form>
                        </div>

                        <div>
                            <h2 style={{ fontVariant: 'small-caps', marginBottom: '1rem' }}>Join Existing Trip</h2>
                            <p className="subtitle" style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>Paste the "Ledger ID" from your trip mates.</p>

                            <div style={{ background: '#fcfaf2', padding: '0.8rem', border: '1px solid #7f8c8d', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.75rem', borderLeft: '4px solid #7f8c8d' }}>
                                <i><b>Note:</b> This is a private ledger. After adding updates, click "Share" inside the trip and send the new code to your friends to keep everyone in sync.</i>
                            </div>

                            <form onSubmit={handleImport}>
                                <div className="form-group">
                                    <textarea
                                        className="input"
                                        style={{ height: '80px', fontSize: '0.8rem', resize: 'none' }}
                                        value={importCode}
                                        onChange={(e) => setImportCode(e.target.value)}
                                        placeholder="Paste Ledger Code here..."
                                    />
                                    <button type="submit" className="btn" style={{ marginTop: '1rem', width: '100%', border: '1px solid #ccc' }}>Import Ledger</button>
                                </div>
                            </form>
                        </div>

                        <div className="modal-actions" style={{ borderTop: '1px solid #eee', paddingTop: '1.5rem', marginTop: '1rem' }}>
                            <button type="button" className="btn" style={{ width: '100%' }} onClick={() => setShowAdd(false)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid">
                {trips.length === 0 ? (
                    <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem 2rem' }}>
                        <h3 style={{ color: 'var(--text-secondary)' }}>No trips yet. Create your first adventure!</h3>
                    </div>
                ) : (
                    trips.map(trip => (
                        <div
                            key={trip.id}
                            className="card trip-card animate-fade-in"
                            onClick={() => onOpenTrip(trip.id)}
                        >
                            <h3>{trip.name}</h3>
                            <p className="trip-info">
                                {trip.people.length} People · {trip.transactions.length} Transactions
                            </p>
                            <button
                                className="btn-danger delete-trip"
                                style={{ padding: '0.4rem 0.8rem', borderRadius: '8px' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteTrip(trip.id, e);
                                }}
                            >
                                Delete
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default Home;
