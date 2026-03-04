import React from 'react';

function About() {
    return (
        <div className="animate-fade-in manual-container" style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '4rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem', borderBottom: '2px solid var(--accent-primary)', paddingBottom: '2rem' }}>
                <h1 style={{ fontSize: '3rem', fontVariant: 'small-caps', letterSpacing: '2px' }}>TriExp Operator's Manual</h1>
                <p className="subtitle" style={{ fontStyle: 'italic', marginTop: '1rem' }}>A Comprehensive Guide to Group Expense Management</p>
            </div>

            {/* General Philosophy */}
            <section className="manual-section" style={{ marginBottom: '3rem' }}>
                <h2 style={{ borderBottom: '1px solid #ccc', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>I. General Principles</h2>
                <div className="card">
                    <p style={{ lineHeight: '1.8' }}>
                        TriExp is designed to serve as a digital ledger for group excursions. It operates on the principle of <b>Optimized Settlement</b>, ensuring that total group debt is cleared with the minimum number of physical transactions possible.
                    </p>
                    <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem', lineHeight: '1.8' }}>
                        <li><b>Data Integrity:</b> All calculations are performed in real-time.</li>
                        <li><b>Transparency:</b> Every transaction clearly shows who paid and who was included.</li>
                        <li><b>Persistence:</b> Data is stored locally on your device for immediate access without login.</li>
                    </ul>
                </div>
            </section>

            {/* Trip Setup */}
            <section className="manual-section" style={{ marginBottom: '3rem' }}>
                <h2 style={{ borderBottom: '1px solid #ccc', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>II. Organizing Your Group</h2>
                <div className="card">
                    <h3>1. Adding Members</h3>
                    <p style={{ marginTop: '0.5rem' }}>Use the <b>"+ Add Member"</b> button to introduce new participants. You can rename them at any time by clicking directly on their name label.</p>

                    <h3 style={{ marginTop: '1.5rem' }}>2. The Pause/Resume System</h3>
                    <p style={{ marginTop: '0.5rem' }}>If a member joins for only part of a trip or stops participating midway:</p>
                    <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                        <li><b>Pause:</b> Moves the member to the "Inactive" list. They remain in the ledger for past debts but are excluded from new expenses.</li>
                        <li><b>Resume:</b> Brings the member back into the active rotation for future splits.</li>
                    </ul>

                    <h3 style={{ marginTop: '1.5rem' }}>3. Permanent Removal</h3>
                    <p style={{ marginTop: '0.5rem' }}>A member can only be <b>Deleted</b> if they have zero financial history (Spent = 0, Owes = 0). This prevents accounting errors in the settlement report.</p>
                </div>
            </section>

            {/* Expenses */}
            <section className="manual-section" style={{ marginBottom: '3rem' }}>
                <h2 style={{ borderBottom: '1px solid #ccc', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>III. Managing Expenditures</h2>
                <div className="card">
                    <h3>1. Recording an Expense</h3>
                    <p style={{ marginTop: '0.5rem' }}>Click <b>"Add Expense"</b> whenever a purchase is made for the group. Specify the total amount and who contributed the funds.</p>

                    <h3 style={{ marginTop: '1.5rem' }}>2. Splitting Policies</h3>
                    <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                        <li><b>Split Equally:</b> Automatically divides the bill among all selected active members.</li>
                        <li><b>Custom Split:</b> Allows you to enter specific Rupee amounts for each individual (e.g., if one person ordered an expensive dish).</li>
                    </ul>

                    <h3 style={{ marginTop: '1.5rem' }}>3. Multi-Payer Mode</h3>
                    <p style={{ marginTop: '0.5rem' }}>If two or more people contributed money for a single bill, enter their respective contributions in the <b>"Who Paid?"</b> grid. The total must match the bill amount.</p>
                </div>
            </section>

            {/* Payments */}
            <section className="manual-section" style={{ marginBottom: '3rem' }}>
                <h2 style={{ borderBottom: '1px solid #ccc', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>IV. Recording Payments & Reimbursements</h2>
                <div className="card">
                    <h3>1. Direct Transfers</h3>
                    <p style={{ marginTop: '0.5rem' }}>When one person pays another person directly to settle a debt, use <b>"Record Payment 💸"</b>. This is NOT an expense; it is a transfer of balance.</p>

                    <h3 style={{ marginTop: '1.5rem' }}>2. Linking to Expenditures</h3>
                    <p style={{ marginTop: '0.5rem' }}>You can link a payment to a specific previous expenditure (like "Taxi Fare") or mark it as a "General" settlement for multiple combined costs.</p>
                </div>
            </section>

            {/* Settlement */}
            <section className="manual-section" style={{ marginBottom: '3rem' }}>
                <h2 style={{ borderBottom: '1px solid #ccc', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>V. Final Settlement Report</h2>
                <div className="card">
                    <p>The <b>"Settlement"</b> button generates a master report. It analyzes the entire trip history and dictates the most efficient way to clear all debts. Follow the instructions listed (e.g., "Rahul pays Harsha Rs 500") to close the trip ledger.</p>
                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f5f5f5', borderLeft: '4px solid var(--accent-primary)', fontSize: '0.9rem' }}>
                        <b>Note:</b> A member marked as (Dr) is a debtor (owes money). A member marked as (Cr) is a creditor (is owed money).
                    </div>
                </div>
            </section>

            <footer style={{ textAlign: 'center', marginTop: '4rem', opacity: 0.6, fontSize: '0.8rem' }}>
                <p>© 2026 TriExp Digital Ledger Systems</p>
                <p>Designed for Clarity. Optimized for Accuracy.</p>
            </footer>
        </div>
    );
}

export default About;
