const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../data/billing.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    console.log("Checking 'invoices' table schema:");
    db.all("PRAGMA table_info(invoices)", (err, rows) => {
        if (err) console.error(err);
        else console.table(rows);
    });

    console.log("Checking 'collector_payments' table schema:");
    db.all("PRAGMA table_info(collector_payments)", (err, rows) => {
        if (err) console.error(err);
        else console.table(rows);
    });

    console.log("Checking 'payment_gateway_transactions' table schema:");
    db.all("PRAGMA table_info(payment_gateway_transactions)", (err, rows) => {
        if (err) console.error(err);
        else console.table(rows);
    });
});

db.close();
