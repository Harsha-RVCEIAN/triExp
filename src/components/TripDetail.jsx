import React, { useState, useMemo } from 'react';
import Calculator from './Calculator';

function TripDetail({ trip, onUpdateTrip, onBack }) {
    const [numPeopleInput, setNumPeopleInput] = useState(trip.people.length || '');
    const [isSettingUp, setIsSettingUp] = useState(trip.people.length === 0);
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showSettlementModal, setShowSettlementModal] = useState(false);
    const [editingTransactionId, setEditingTransactionId] = useState(null);
    const [editingPersonId, setEditingPersonId] = useState(null);
    const [tempName, setTempName] = useState('');
    const [showCalculator, setShowCalculator] = useState(false);
    const [calcTarget, setCalcTarget] = useState({ type: 'amount', id: null });

    // New states for "Who Left" flow
    const [isSelectingLeavers, setIsSelectingLeavers] = useState(false);
    const [targetLeaverCount, setTargetLeaverCount] = useState(0);
    const [selectedLeavers, setSelectedLeavers] = useState([]);

    const [currentTransaction, setCurrentTransaction] = useState({
        amount: '',
        desc: '',
        payments: {}, // { personId: amount }
        splitType: 'equally',
        participants: [],
        individualSplits: {},
        type: 'expense', // 'expense' or 'payment'
        linkedExpenseId: '' // For payments: Link to EXACTLY ONE or 'general'
    });

    const people = trip.people || [];

    const handleSetupPeople = (count) => {
        const currentCount = people.length;
        if (count > currentCount) {
            const newPeople = [...people];
            for (let i = currentCount; i < count; i++) {
                newPeople.push({
                    id: `p-${Date.now()}-${i}`,
                    name: `Person ${i + 1}`,
                    isPaused: false
                });
            }
            onUpdateTrip({ ...trip, people: newPeople });
            setIsSettingUp(false);
        } else if (count < currentCount) {
            setTargetLeaverCount(currentCount - count);
            setSelectedLeavers([]);
            setIsSelectingLeavers(true);
        } else {
            setIsSettingUp(false);
        }
    };

    const confirmLeavers = () => {
        const updatedPeople = people.map(p => ({
            ...p,
            isPaused: selectedLeavers.includes(p.id) ? true : p.isPaused
        }));
        onUpdateTrip({ ...trip, people: updatedPeople });
        setIsSelectingLeavers(false);
        setIsSettingUp(false);
    };

    const updatePersonName = (id, newName) => {
        const updatedPeople = people.map(p => p.id === id ? { ...p, name: newName } : p);
        onUpdateTrip({ ...trip, people: updatedPeople });
    };

    const togglePausePerson = (id) => {
        const updatedPeople = people.map(p => p.id === id ? { ...p, isPaused: !p.isPaused } : p);
        onUpdateTrip({ ...trip, people: updatedPeople });
    };

    const handleOpenExpenseModal = (trans = null) => {
        if (trans) {
            setEditingTransactionId(trans.id);
            setCurrentTransaction({
                amount: trans.amount.toString(),
                desc: trans.desc || '',
                payments: Object.fromEntries(Object.entries(trans.payments || {}).map(([k, v]) => [k, v.toString()])),
                splitType: trans.splitType || 'equally',
                participants: trans.participants || [],
                individualSplits: Object.fromEntries(Object.entries(trans.individualSplits || {}).map(([k, v]) => [k, v.toString()])),
                type: 'expense'
            });
        } else {
            setEditingTransactionId(null);
            const activePeopleIds = people.filter(p => !p.isPaused).map(p => p.id);
            setCurrentTransaction({
                amount: '',
                desc: '',
                payments: {},
                splitType: 'equally',
                participants: activePeopleIds,
                individualSplits: {},
                type: 'expense'
            });
        }
        setShowExpenseModal(true);
    };

    const handleOpenPaymentModal = (trans = null) => {
        if (trans) {
            setEditingTransactionId(trans.id);
            setCurrentTransaction({
                amount: trans.amount.toString(),
                desc: trans.desc || '',
                payments: Object.fromEntries(Object.entries(trans.payments || {}).map(([k, v]) => [k, v.toString()])),
                participants: trans.participants || [],
                type: 'payment',
                linkedExpenseId: trans.linkedExpenseId || 'general'
            });
        } else {
            setEditingTransactionId(null);
            setCurrentTransaction({
                amount: '',
                desc: '',
                payments: {},
                participants: [],
                type: 'payment',
                linkedExpenseId: 'general'
            });
        }
        setShowPaymentModal(true);
    };

    const deleteTransaction = (id) => {
        if (window.confirm('Delete this record?')) {
            onUpdateTrip({
                ...trip,
                transactions: trip.transactions.filter(t => t.id !== id)
            });
        }
    };

    const handleSaveTransaction = (e) => {
        e.preventDefault();
        const totalAmount = parseFloat(currentTransaction.amount);

        if (currentTransaction.type === 'payment') {
            const senderId = Object.keys(currentTransaction.payments)[0];
            const receiverId = currentTransaction.participants[0];
            if (!senderId || !receiverId || senderId === receiverId) {
                alert("Select both sender and different receiver.");
                return;
            }
        } else {
            const sumPayments = Object.values(currentTransaction.payments).reduce((a, b) => a + (parseFloat(b) || 0), 0);
            if (Math.abs(sumPayments - totalAmount) > 0.01) {
                alert(`Payment mismatch: Rs ${sumPayments.toFixed(2)} vs Total Rs ${totalAmount.toFixed(2)}.`);
                return;
            }
            if (currentTransaction.participants.length === 0) {
                alert("Select at least one participant.");
                return;
            }
            if (currentTransaction.splitType === 'individual') {
                const sumSplits = Object.values(currentTransaction.individualSplits).reduce((a, b) => a + (parseFloat(b) || 0), 0);
                if (Math.abs(sumSplits - totalAmount) > 0.01) {
                    alert(`Split mismatch: Rs ${sumSplits.toFixed(2)} vs Total Rs ${totalAmount.toFixed(2)}.`);
                    return;
                }
            }
        }

        const newTrans = {
            ...currentTransaction,
            id: editingTransactionId || Date.now().toString(),
            amount: totalAmount,
            payments: currentTransaction.type === 'payment' ? currentTransaction.payments : Object.fromEntries(Object.entries(currentTransaction.payments).map(([id, val]) => [id, parseFloat(val)])),
            individualSplits: currentTransaction.type === 'payment' ? {} : Object.fromEntries(Object.entries(currentTransaction.individualSplits).map(([id, val]) => [id, parseFloat(val)]))
        };

        const updatedTransactions = editingTransactionId
            ? trip.transactions.map(t => t.id === editingTransactionId ? newTrans : t)
            : [...trip.transactions, newTrans];

        onUpdateTrip({ ...trip, transactions: updatedTransactions });
        setShowExpenseModal(false);
        setShowPaymentModal(false);
    };

    const personStats = useMemo(() => {
        const spends = {};
        const individualExpenses = {};
        people.forEach(p => { spends[p.id] = 0; individualExpenses[p.id] = 0; });

        trip.transactions.forEach(t => {
            if (t.type === 'payment') {
                const senderId = Object.keys(t.payments || {})[0];
                const receiverId = t.participants[0];
                if (senderId && receiverId) {
                    spends[senderId] += t.amount;
                    individualExpenses[receiverId] += t.amount;
                }
            } else {
                Object.keys(t.payments || {}).forEach(pId => { if (spends[pId] !== undefined) spends[pId] += t.payments[pId]; });
                if (t.splitType === 'equally') {
                    const parts = t.participants || [];
                    if (parts.length > 0) {
                        const share = t.amount / parts.length;
                        parts.forEach(pId => { if (individualExpenses[pId] !== undefined) individualExpenses[pId] += share; });
                    }
                } else {
                    const splits = t.individualSplits || {};
                    Object.keys(splits).forEach(pId => { if (individualExpenses[pId] !== undefined) individualExpenses[pId] += (splits[pId] || 0); });
                }
            }
        });

        return people.map(p => ({
            ...p,
            spend: spends[p.id] || 0,
            expense: individualExpenses[p.id] || 0,
            balance: (spends[p.id] || 0) - (individualExpenses[p.id] || 0)
        }));
    }, [trip, people]);

    const overallSummary = useMemo(() => {
        const expenses = trip.transactions.filter(t => t.type !== 'payment');
        const totalSpent = expenses.reduce((acc, t) => acc + t.amount, 0);
        return {
            totalSpent,
            totalTransactions: trip.transactions.length,
            avg: people.length > 0 ? (totalSpent / people.length) : 0
        };
    }, [trip, people]);

    const settlements = useMemo(() => {
        let balances = personStats.map(s => ({ ...s }));
        const result = [];
        let debtors = balances.filter(b => b.balance < -0.01).sort((a, b) => a.balance - b.balance);
        let creditors = balances.filter(b => b.balance > 0.01).sort((a, b) => b.balance - a.balance);
        let d = 0, c = 0;
        while (d < debtors.length && c < creditors.length) {
            const amount = Math.min(-debtors[d].balance, creditors[c].balance);
            result.push({ from: debtors[d].name, to: creditors[c].name, amount: amount.toFixed(2) });
            debtors[d].balance += amount; creditors[c].balance -= amount;
            if (Math.abs(debtors[d].balance) < 0.01) d++;
            if (Math.abs(creditors[c].balance) < 0.01) c++;
        }
        return result;
    }, [personStats]);

    const getPersonName = (id) => people.find(p => p.id === id)?.name || 'Unknown';
    const getExpenseLabel = (id) => {
        if (id === 'general') return 'General (2 or more combined)';
        const exp = trip.transactions.find(t => t.id === id);
        return exp ? `For: ${exp.desc}` : 'General (2 or more combined)';
    };

    const activePeople = personStats.filter(p => !p.isPaused);
    const inactivePeople = personStats.filter(p => p.isPaused);

    const addNewPerson = () => {
        const newPerson = {
            id: `p-${Date.now()}`,
            name: `Person ${people.length + 1}`,
            isPaused: false
        };
        onUpdateTrip({ ...trip, people: [...people, newPerson] });
        setEditingPersonId(newPerson.id);
        setTempName(newPerson.name);
    };

    const deletePerson = (id) => {
        if (window.confirm('Delete this person permanently?')) {
            onUpdateTrip({
                ...trip,
                people: people.filter(p => p.id !== id)
            });
        }
    };

    if (isSettingUp) {
        return (
            <div className="animate-fade-in card" style={{ maxWidth: '650px', margin: '4rem auto' }}>
                <h2 className="hero-title">{isSelectingLeavers ? "Who is going?" : "Group Membership"}</h2>
                <div style={{ marginTop: '2rem' }}>
                    {!isSelectingLeavers ? (
                        <><input type="number" className="input" value={numPeopleInput} onChange={(e) => setNumPeopleInput(e.target.value)} placeholder="Count" autoFocus />
                            <button className="btn btn-primary" style={{ marginTop: '1.5rem', width: '100%' }} onClick={() => { const count = parseInt(numPeopleInput); if (count > 0) handleSetupPeople(count); }}>Update Size</button></>
                    ) : (
                        <><div className="participant-toggle-grid">{people.map(p => (<div key={p.id} className={`toggle-chip ${selectedLeavers.includes(p.id) ? 'active' : ''}`} onClick={() => {
                            if (selectedLeavers.includes(p.id)) setSelectedLeavers(selectedLeavers.filter(id => id !== p.id));
                            else if (selectedLeavers.length < targetLeaverCount) setSelectedLeavers([...selectedLeavers, p.id]);
                        }} style={selectedLeavers.includes(p.id) ? { background: 'var(--danger)' } : {}}>{p.name}</div>))}</div>
                            <button className="btn btn-primary" style={{ marginTop: '1.5rem', width: '100%' }} disabled={selectedLeavers.length !== targetLeaverCount} onClick={confirmLeavers}>Confirm Leavers</button></>
                    )}
                    <button className="btn" style={{ marginTop: '1rem', width: '100%' }} onClick={() => { setIsSettingUp(false); setIsSelectingLeavers(false); }}>Cancel</button>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="header-row">
                <div><button onClick={onBack} className="btn" style={{ background: 'none', padding: 0, color: 'var(--accent-primary)', marginBottom: '1rem', fontWeight: 600 }}>← Trips</button>
                    <h1 className="hero-title">{trip.name}</h1></div>
                <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                    <div style={{ marginRight: '1rem', textAlign: 'right' }}>
                        <span className="label" style={{ display: 'block', fontSize: '0.75rem' }}>Active Group</span>
                        <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-primary)' }}>{activePeople.length}</span>
                    </div>
                    <button className="btn" style={{ border: '1px solid #7f8c8d' }} onClick={() => {
                        const code = btoa(JSON.stringify(trip));
                        navigator.clipboard.writeText(code);
                        alert("Ledger ID copied! Share it with your group members.");
                    }}>Share</button>
                    <button className="btn" onClick={addNewPerson}>+ Add Member</button>
                    <button className="btn" style={{ border: '1px solid var(--accent-secondary)', color: 'var(--accent-secondary)' }} onClick={() => setShowSettlementModal(true)}>Settlement</button>
                    <button className="btn btn-primary" onClick={() => handleOpenExpenseModal()}>Add Expense</button>
                    <button className="btn" style={{ border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)' }} onClick={() => handleOpenPaymentModal()}>Record Payment 💸</button>
                </div>
            </div>

            <div style={{ marginBottom: '3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.6rem', color: 'var(--text-primary)' }}>Trip Members</h2>
                </div>

                <div className="person-grid">
                    {/* Active People */}
                    {activePeople.map((person) => (
                        <div key={person.id} className="card person-card" style={{ borderTop: '4px solid var(--accent-primary)', minHeight: '180px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ marginBottom: '1.2rem' }}>
                                {editingPersonId === person.id ? (
                                    <input
                                        className="input"
                                        style={{ padding: '0.5rem', fontSize: '1rem', width: '100%', background: '#f5f5f5', color: 'var(--text-primary)', border: '1px solid #ccc' }}
                                        value={tempName}
                                        autoFocus
                                        onChange={(e) => setTempName(e.target.value)}
                                        onBlur={() => {
                                            if (tempName.trim()) updatePersonName(person.id, tempName.trim());
                                            setEditingPersonId(null);
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                if (tempName.trim()) updatePersonName(person.id, tempName.trim());
                                                setEditingPersonId(null);
                                            }
                                        }}
                                    />
                                ) : (
                                    <h3
                                        onClick={() => { setEditingPersonId(person.id); setTempName(person.name); }}
                                        style={{ cursor: 'pointer', flex: 1, color: 'var(--text-primary)' }}
                                    >
                                        {person.name} <span style={{ fontSize: '0.8rem', opacity: 0.5 }}>✏️</span>
                                    </h3>
                                )}
                                {person.spend === 0 && person.expense === 0 && (
                                    <button
                                        className="btn btn-danger"
                                        style={{ padding: '0.2rem 0.4rem', fontSize: '0.6rem', position: 'absolute', top: '10px', right: '10px' }}
                                        onClick={(e) => { e.stopPropagation(); deletePerson(person.id); }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                            <div style={{ flex: 1 }}>
                                <p className="label" style={{ marginBottom: '0.4rem' }}>Spent: Rs {person.spend.toFixed(2)}</p>
                                <p className="label">Owes: Rs {person.expense.toFixed(2)}</p>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                                <button
                                    className="btn"
                                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: 'rgba(255,59,48,0.1)', color: '#ff4d4d', border: '1px solid rgba(255,59,48,0.2)' }}
                                    onClick={() => togglePausePerson(person.id)}
                                >
                                    Pause
                                </button>
                                <div className={`amount-badge ${person.balance > 0 ? 'badge-positive' : person.balance < 0 ? 'badge-negative' : 'badge-neutral'}`} style={{ margin: 0 }}>
                                    Rs {Math.abs(person.balance).toFixed(2)} {person.balance > 0 ? '(Cr)' : '(Dr)'}
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Inactive People */}
                    {inactivePeople.map((person) => (
                        <div key={person.id} className="card person-card paused" style={{ borderTop: '4px solid #444', opacity: 0.7, minHeight: '180px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ marginBottom: '1.2rem', position: 'relative' }}>
                                <h3 style={{ textDecoration: 'line-through', color: 'var(--text-secondary)' }}>{person.name}</h3>
                                {person.spend === 0 && person.expense === 0 && (
                                    <button
                                        className="btn btn-danger"
                                        style={{ padding: '0.2rem 0.4rem', fontSize: '0.6rem', position: 'absolute', top: '0px', right: '0px' }}
                                        onClick={(e) => { e.stopPropagation(); deletePerson(person.id); }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                            <div style={{ flex: 1 }}>
                                <p className="label" style={{ marginBottom: '0.4rem' }}>Past Spent: Rs {person.spend.toFixed(2)}</p>
                                <p className="label">Past Share: Rs {person.expense.toFixed(2)}</p>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                                <button
                                    className="btn"
                                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: 'rgba(52,199,89,0.1)', color: '#4dff4d', border: '1px solid rgba(52,199,89,0.2)' }}
                                    onClick={() => togglePausePerson(person.id)}
                                >
                                    Resume
                                </button>
                                <div className="amount-badge badge-neutral" style={{ margin: 0 }}>
                                    Inactive
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="card" style={{ marginTop: '3rem', borderBottom: 'none' }}>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '2rem', fontVariant: 'small-caps' }}>Transaction History (Ledger)</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0' }}>
                    {trip.transactions.slice().reverse().map((t, idx) => (
                        <div key={t.id} style={{
                            padding: '1.5rem',
                            background: idx % 2 === 0 ? '#fff' : '#f9f9f9',
                            borderBottom: '1px solid #eee',
                            borderLeft: t.type === 'payment' ? '4px solid var(--accent-primary)' : 'none'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h4 style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>{t.type === 'payment' ? 'Payment Transfer 💸' : t.desc}</h4>
                                    <p style={{ fontSize: '1.3rem', fontWeight: 700, color: t.type === 'payment' ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>Rs {t.amount.toFixed(2)}</p>
                                    <div style={{ marginTop: '0.8rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        {t.type === 'payment' ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                                                <span>{getPersonName(Object.keys(t.payments)[0])} → {getPersonName(t.participants[0])}</span>
                                                <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{getExpenseLabel(t.linkedExpenseId)}</span>
                                                {t.desc && <span style={{ opacity: 0.8 }}>Note: {t.desc}</span>}
                                            </div>
                                        ) : (
                                            <span>Paid by: {Object.entries(t.payments).map(([pId, amt]) => `${getPersonName(pId)} (Rs ${amt})`).join(', ')}</span>
                                        )}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', border: '1px solid #ddd' }} onClick={() => t.type === 'payment' ? handleOpenPaymentModal(t) : handleOpenExpenseModal(t)}>Edit</button>
                                    <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => deleteTransaction(t.id)}>Del</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Settlement Modal */}
            {showSettlementModal && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in" style={{ maxWidth: '600px', borderTop: '6px solid var(--accent-primary)' }}>
                        <h2 style={{ marginBottom: '1rem', fontVariant: 'small-caps', color: 'var(--text-primary)' }}>Final Settlement Report</h2>
                        <p className="subtitle" style={{ marginBottom: '2rem', fontStyle: 'italic' }}>Instructions to clear all outstanding debts.</p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                            {settlements.map((s, i) => (
                                <div key={i} className="settlement-item" style={{ padding: '1.2rem', background: i % 2 === 0 ? '#fff' : '#fcfcfc', borderBottom: '1px dashed #ccc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{s.from}</span> pays <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{s.to}</span>
                                    </div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-primary)' }}>Rs {s.amount}</div>
                                </div>
                            ))}
                            {settlements.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                    Trip is fully settled! ✨
                                </div>
                            )}
                        </div>

                        <div className="modal-actions" style={{ marginTop: '2.5rem' }}>
                            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowSettlementModal(false)}>Got it</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Expense Modal */}
            {showExpenseModal && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in" style={{ maxWidth: '700px', maxHeight: '95vh', overflowY: 'auto', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>{editingTransactionId ? 'Edit' : 'Add'} Expense</h2>
                            <button
                                type="button"
                                className="btn"
                                onClick={() => setShowCalculator(true)}
                                style={{ background: '#e6912c', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                <span style={{ fontSize: '1.2rem' }}>🧮</span>
                            </button>
                        </div>
                        <form onSubmit={handleSaveTransaction}>
                            <div className="form-group"><label className="label">Amount (Rs)</label><input required type="number" step="0.01" className="input" value={currentTransaction.amount} onFocus={() => setCalcTarget({ type: 'amount', id: null })} onChange={(e) => setCurrentTransaction({ ...currentTransaction, amount: e.target.value })} /></div>
                            <div className="form-group"><label className="label">Expenditure Description</label><input required className="input" value={currentTransaction.desc} onChange={(e) => setCurrentTransaction({ ...currentTransaction, desc: e.target.value })} placeholder="Shared Dinner, etc." /></div>
                            <div className="form-group"><label className="label">Who Paid? (Contribution)</label>
                                <div className="card" style={{ background: '#f9f9f9', padding: '1rem', border: '1px solid #ddd' }}>
                                    <div className="setup-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', marginTop: 0 }}>
                                        {people.filter(p => !p.isPaused).map(p => (
                                            <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                                <span className="avatar-name" style={{ fontSize: '0.75rem' }}>{p.name}</span>
                                                <input type="number" step="0.01" className="input" style={{ padding: '0.4rem' }} value={currentTransaction.payments[p.id] || ''} onFocus={() => setCalcTarget({ type: 'payment', id: p.id })} onChange={(e) => setCurrentTransaction({ ...currentTransaction, payments: { ...currentTransaction.payments, [p.id]: e.target.value } })} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="form-group"><label className="label">Split Among</label>
                                <div className="participant-toggle-grid">{people.map(p => (<div key={p.id} className={`toggle-chip ${currentTransaction.participants.includes(p.id) ? 'active' : ''}`} onClick={() => {
                                    const exists = currentTransaction.participants.includes(p.id);
                                    const newParts = exists ? currentTransaction.participants.filter(id => id !== p.id) : [...currentTransaction.participants, p.id];
                                    setCurrentTransaction({ ...currentTransaction, participants: newParts });
                                }}>{p.name}</div>))}</div>
                            </div>

                            <div className="form-group"><label className="label">Split Policy</label>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button type="button" className={`btn ${currentTransaction.splitType === 'equally' ? 'btn-primary' : ''}`} style={{ flex: 1 }} onClick={() => setCurrentTransaction({ ...currentTransaction, splitType: 'equally' })}>Split Equally</button>
                                    <button type="button" className={`btn ${currentTransaction.splitType === 'individual' ? 'btn-primary' : ''}`} style={{ flex: 1 }} onClick={() => setCurrentTransaction({ ...currentTransaction, splitType: 'individual' })}>Custom Split</button>
                                </div>
                            </div>

                            {currentTransaction.splitType === 'individual' && (
                                <div className="card" style={{ background: 'rgba(255,255,255,0.03)', marginTop: '1rem' }}>
                                    {people.filter(p => currentTransaction.participants.includes(p.id)).map(p => (
                                        <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.8rem' }}>
                                            <span style={{ flex: 1, fontSize: '0.9rem' }}>{p.name}</span>
                                            <input className="input" style={{ width: '120px', padding: '0.4rem' }} type="number" placeholder="Share" value={currentTransaction.individualSplits[p.id] || ''} onFocus={() => setCalcTarget({ type: 'split', id: p.id })} onChange={(e) => setCurrentTransaction({ ...currentTransaction, individualSplits: { ...currentTransaction.individualSplits, [p.id]: e.target.value } })} />
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="modal-actions"><button type="button" className="btn" onClick={() => setShowExpenseModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">Save Expense</button></div>
                        </form>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in" style={{ maxWidth: '700px', maxHeight: '95vh', overflowY: 'auto' }}>
                        <h2 style={{ marginBottom: '2rem', color: 'var(--text-primary)' }}>{editingTransactionId ? 'Edit' : 'Record'} Payment 💸</h2>
                        <form onSubmit={handleSaveTransaction}>
                            <div className="form-group"><label className="label">Amount Transferred (Rs)</label><input required type="number" step="0.01" className="input" value={currentTransaction.amount} onChange={(e) => setCurrentTransaction({ ...currentTransaction, amount: e.target.value })} /></div>
                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                <div className="form-group"><label className="label">Sender (Payer)</label>
                                    <div className="avatar-grid">{people.map(p => (<div key={p.id} className={`avatar-item ${Object.keys(currentTransaction.payments)[0] === p.id ? 'selected' : ''}`} onClick={() => setCurrentTransaction({ ...currentTransaction, payments: { [p.id]: parseFloat(currentTransaction.amount) || 0 } })}><div className="avatar-circle">{p.name[0]}</div><span className="avatar-name">{p.name}</span></div>))}</div>
                                </div>
                                <div className="form-group"><label className="label">Receiver</label>
                                    <div className="avatar-grid">{people.map(p => (<div key={p.id} className={`avatar-item ${currentTransaction.participants[0] === p.id ? 'selected' : ''}`} onClick={() => setCurrentTransaction({ ...currentTransaction, participants: [p.id] })}><div className="avatar-circle" style={{ background: 'var(--accent-gradient)' }}>{p.name[0]}</div><span className="avatar-name">{p.name}</span></div>))}</div>
                                </div>
                            </div>
                            <div className="form-group" style={{ marginTop: '1.5rem' }}>
                                <label className="label">Link to Expenditure</label>
                                <div className="participant-toggle-grid">
                                    <div className={`toggle-chip ${currentTransaction.linkedExpenseId === 'general' ? 'active' : ''}`} onClick={() => setCurrentTransaction({ ...currentTransaction, linkedExpenseId: 'general' })}>General (2 or more combined)</div>
                                    {trip.transactions.filter(t => t.type !== 'payment').map(t => (
                                        <div key={t.id} className={`toggle-chip ${currentTransaction.linkedExpenseId === t.id ? 'active' : ''}`} onClick={() => setCurrentTransaction({ ...currentTransaction, linkedExpenseId: t.id })}>{t.desc}</div>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group"><label className="label">Note (Optional)</label><input className="input" value={currentTransaction.desc} onChange={(e) => setCurrentTransaction({ ...currentTransaction, desc: e.target.value })} placeholder="Reason..." /></div>
                            <div className="modal-actions"><button type="button" className="btn" onClick={() => setShowPaymentModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">Save Payment</button></div>
                        </form>
                    </div>
                </div>
            )}

            {showCalculator && (
                <Calculator
                    onApply={(val) => {
                        if (calcTarget.type === 'amount') {
                            setCurrentTransaction({ ...currentTransaction, amount: val });
                        } else if (calcTarget.type === 'payment') {
                            setCurrentTransaction({
                                ...currentTransaction,
                                payments: { ...currentTransaction.payments, [calcTarget.id]: val }
                            });
                        } else if (calcTarget.type === 'split') {
                            setCurrentTransaction({
                                ...currentTransaction,
                                individualSplits: { ...currentTransaction.individualSplits, [calcTarget.id]: val }
                            });
                        }
                        setShowCalculator(false);
                    }}
                    onClose={() => setShowCalculator(false)}
                />
            )}
        </div>
    );
}

export default TripDetail;
