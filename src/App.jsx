import React, { useState, useEffect } from 'react';
import Home from './components/Home';
import TripDetail from './components/TripDetail';
import About from './components/About';
import Contact from './components/Contact';

function App() {
  const [trips, setTrips] = useState(() => {
    const saved = localStorage.getItem('triexp_trips');
    return saved ? JSON.parse(saved) : [];
  });
  const [view, setView] = useState('home'); // home, about, contact, trip-detail
  const [activeTripId, setActiveTripId] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('triexp_trips', JSON.stringify(trips));
  }, [trips]);

  const addTrip = (name) => {
    const newTrip = {
      id: Date.now().toString(),
      name,
      people: [],
      transactions: [],
      createdAt: new Date().toISOString()
    };
    setTrips([...trips, newTrip]);
  };

  const importTrip = (tripData) => {
    try {
      const imported = JSON.parse(atob(tripData));
      // Ensure it has a unique ID in this local storage
      imported.id = Date.now().toString() + "-shared";
      setTrips([...trips, imported]);
      return true;
    } catch (e) {
      alert("Invalid Ledger Code.");
      return false;
    }
  };

  const deleteTrip = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this trip?')) {
      setTrips(trips.filter(t => t.id !== id));
      if (activeTripId === id) setView('home');
    }
  };

  const updateTrip = (updatedTrip) => {
    setTrips(trips.map(t => t.id === updatedTrip.id ? updatedTrip : t));
  };

  const openTrip = (id) => {
    setActiveTripId(id);
    setView('trip-detail');
    setIsMenuOpen(false);
  };

  const activeTrip = trips.find(t => t.id === activeTripId);

  return (
    <div className="app-root">
      {/* Navbar */}
      <nav className="navbar">
        <div
          className={`menu-trigger ${isMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>

        <div className="project-brand" onClick={() => setView('home')} style={{ cursor: 'pointer' }}>
          TriExp
        </div>


      </nav>

      {/* Sidebar Overlay */}
      <div
        className={`sidebar-overlay ${isMenuOpen ? 'visible' : ''}`}
        onClick={() => setIsMenuOpen(false)}
      ></div>

      {/* Sidebar */}
      <aside className={`sidebar ${isMenuOpen ? 'open' : ''}`}>
        <a
          href="#"
          className={`nav-link ${view === 'home' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); setView('home'); setIsMenuOpen(false); }}
        >
          Home
        </a>
        <a
          href="#"
          className={`nav-link ${view === 'about' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); setView('about'); setIsMenuOpen(false); }}
        >
          About App
        </a>
        <a
          href="#"
          className={`nav-link ${view === 'contact' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); setView('contact'); setIsMenuOpen(false); }}
        >
          Contact Details
        </a>
      </aside>

      {/* Main Content Area */}
      <main className="main-container">
        {view === 'home' && (
          <Home
            trips={trips}
            onAddTrip={addTrip}
            onImportTrip={importTrip}
            onDeleteTrip={deleteTrip}
            onOpenTrip={openTrip}
          />
        )}

        {view === 'trip-detail' && activeTrip && (
          <TripDetail
            trip={activeTrip}
            onUpdateTrip={updateTrip}
            onBack={() => setView('home')}
          />
        )}

        {view === 'about' && <About />}
        {view === 'contact' && <Contact />}
      </main>
    </div>
  );
}

export default App;
