const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'PSSMS'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('✅ Connected to MySQL database');
});

const JWT_SECRET = 'smartpark_secret_key_2025';

// ============ AUTHENTICATION ============
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    db.query('SELECT * FROM User WHERE Username = ?', [username], async (err, results) => {
        if (err || results.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const user = results[0];
        
        if (password !== user.Password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ userId: user.UserID, username: user.Username }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ message: 'Login successful', token, username: user.Username });
    });
});

// ============ CAR ENDPOINTS ============
app.get('/api/cars', (req, res) => {
    db.query('SELECT * FROM Car ORDER BY CreatedAt DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/cars', (req, res) => {
    const { PlateNumber, DriverName, PhoneNumber } = req.body;
    db.query('INSERT INTO Car (PlateNumber, DriverName, PhoneNumber) VALUES (?, ?, ?)', 
        [PlateNumber, DriverName, PhoneNumber], 
        (err, result) => {
            if (err) return res.status(400).json({ error: 'Car already exists' });
            res.status(201).json({ message: 'Car added successfully' });
        });
});

// ============ PARKING SLOT ENDPOINTS ============
app.get('/api/slots', (req, res) => {
    db.query('SELECT * FROM ParkingSlot ORDER BY SlotNumber', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/slots', (req, res) => {
    const { SlotNumber, SlotStatus } = req.body;
    db.query('INSERT INTO ParkingSlot (SlotNumber, SlotStatus) VALUES (?, ?)', 
        [SlotNumber, SlotStatus || 'Available'], 
        (err, result) => {
            if (err) return res.status(400).json({ error: 'Slot number already exists' });
            res.status(201).json({ message: 'Parking slot added successfully' });
        });
});

app.put('/api/slots/:slotNumber', (req, res) => {
    const { SlotStatus } = req.body;
    db.query('UPDATE ParkingSlot SET SlotStatus = ? WHERE SlotNumber = ?', 
        [SlotStatus, req.params.slotNumber], 
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Slot status updated' });
        });
});

// ============ PARKING RECORD ENDPOINTS ============
app.get('/api/records', (req, res) => {
    db.query(`
        SELECT pr.*, c.DriverName, c.PhoneNumber 
        FROM ParkingRecord pr
        JOIN Car c ON pr.PlateNumber = c.PlateNumber
        ORDER BY pr.EntryTime DESC
    `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/records', (req, res) => {
    const { EntryTime, PlateNumber, SlotNumber } = req.body;
    
    db.query('SELECT SlotStatus FROM ParkingSlot WHERE SlotNumber = ?', [SlotNumber], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results[0] && results[0].SlotStatus === 'Occupied') {
            return res.status(400).json({ error: 'Parking slot is occupied' });
        }
        
        db.query('INSERT INTO ParkingRecord (EntryTime, PlateNumber, SlotNumber) VALUES (?, ?, ?)', 
            [EntryTime, PlateNumber, SlotNumber], 
            (err, result) => {
                if (err) return res.status(400).json({ error: 'Invalid data' });
                
                db.query('UPDATE ParkingSlot SET SlotStatus = "Occupied" WHERE SlotNumber = ?', [SlotNumber]);
                res.status(201).json({ message: 'Entry recorded', RecordID: result.insertId });
            });
    });
});

app.put('/api/records/:recordId', (req, res) => {
    const { ExitTime } = req.body;
    const recordId = req.params.recordId;
    
    db.query('SELECT EntryTime, SlotNumber FROM ParkingRecord WHERE RecordID = ?', [recordId], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).json({ error: 'Record not found' });
        }
        
        const entryTime = new Date(results[0].EntryTime);
        const exitTimeObj = new Date(ExitTime);
        const durationMs = exitTimeObj - entryTime;
        let durationHours = durationMs / (1000 * 60 * 60);
        
        // Calculate fee: 500 RWF per hour, minimum 1 hour
        let hours = Math.ceil(durationHours);
        if (hours < 1) hours = 1;
        const amountPaid = hours * 500;
        
        db.query('UPDATE ParkingRecord SET ExitTime = ?, Duration = ? WHERE RecordID = ?', 
            [ExitTime, durationHours, recordId], 
            (err) => {
                if (err) return res.status(500).json({ error: err.message });
                
                const slotNumber = results[0].SlotNumber;
                db.query('UPDATE ParkingSlot SET SlotStatus = "Available" WHERE SlotNumber = ?', [slotNumber]);
                
                res.json({ 
                    message: 'Exit recorded',
                    duration: durationHours,
                    amountToPay: amountPaid,
                    recordId: recordId
                });
            });
    });
});

app.delete('/api/records/:recordId', (req, res) => {
    db.query('SELECT SlotNumber FROM ParkingRecord WHERE RecordID = ?', [req.params.recordId], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).json({ error: 'Record not found' });
        }
        
        const slotNumber = results[0].SlotNumber;
        
        db.query('DELETE FROM ParkingRecord WHERE RecordID = ?', [req.params.recordId], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            
            db.query('UPDATE ParkingSlot SET SlotStatus = "Available" WHERE SlotNumber = ?', [slotNumber]);
            res.json({ message: 'Record deleted successfully' });
        });
    });
});

// ============ PAYMENT ENDPOINTS ============
app.post('/api/payments', (req, res) => {
    const { AmountPaid, RecordID } = req.body;
    db.query('INSERT INTO Payment (AmountPaid, PaymentDate, RecordID) VALUES (?, NOW(), ?)', 
        [AmountPaid, RecordID], 
        (err, result) => {
            if (err) return res.status(400).json({ error: 'Payment already recorded' });
            res.status(201).json({ message: 'Payment recorded successfully' });
        });
});

app.get('/api/payments', (req, res) => {
    db.query(`
        SELECT p.*, pr.PlateNumber, pr.EntryTime, pr.ExitTime 
        FROM Payment p
        JOIN ParkingRecord pr ON p.RecordID = pr.RecordID
        ORDER BY p.PaymentDate DESC
    `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ============ REPORTS ============
app.get('/api/reports/daily', (req, res) => {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    
    db.query(`
        SELECT 
            c.PlateNumber,
            pr.EntryTime,
            pr.ExitTime,
            pr.Duration,
            p.AmountPaid,
            p.PaymentDate
        FROM Payment p
        JOIN ParkingRecord pr ON p.RecordID = pr.RecordID
        JOIN Car c ON pr.PlateNumber = c.PlateNumber
        WHERE DATE(p.PaymentDate) = ?
        ORDER BY p.PaymentDate DESC
    `, [date], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const total = results.reduce((sum, r) => sum + parseFloat(r.AmountPaid), 0);
        res.json({ date: date, transactions: results, totalRevenue: total });
    });
});

app.get('/api/bill/:recordId', (req, res) => {
    db.query(`
        SELECT 
            c.PlateNumber,
            c.DriverName,
            c.PhoneNumber,
            pr.EntryTime,
            pr.ExitTime,
            pr.Duration,
            p.AmountPaid,
            p.PaymentDate,
            ps.SlotNumber
        FROM ParkingRecord pr
        JOIN Car c ON pr.PlateNumber = c.PlateNumber
        LEFT JOIN Payment p ON pr.RecordID = p.RecordID
        LEFT JOIN ParkingSlot ps ON pr.SlotNumber = ps.SlotNumber
        WHERE pr.RecordID = ?
    `, [req.params.recordId], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).json({ error: 'Bill not found' });
        }
        res.json(results[0]);
    });
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});