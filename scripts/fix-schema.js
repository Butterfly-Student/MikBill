const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../data/billing.db');
const db = new sqlite3.Database(dbPath);

console.log('🔧 Fixing database schema...');

db.serialize(() => {
    // 1. Check and Add payment_method to invoices
    db.all("PRAGMA table_info(invoices)", (err, rows) => {
        if (err) return console.error(err);
        const hasPaymentMethod = rows.some(r => r.name === 'payment_method');
        if (!hasPaymentMethod) {
            console.log('Adding payment_method to invoices...');
            db.run("ALTER TABLE invoices ADD COLUMN payment_method TEXT", (err) => {
                if (err) console.error('Error adding payment_method:', err.message);
                else console.log('✅ payment_method added to invoices');
            });
        } else {
            console.log('ℹ️ invoices already has payment_method');
        }
    });

    // 2. Check and Add collected_at to collector_payments
    db.all("PRAGMA table_info(collector_payments)", (err, rows) => {
        if (err) return console.error(err);
        const hasCollectedAt = rows.some(r => r.name === 'collected_at');
        if (!hasCollectedAt) {
            console.log('Adding collected_at to collector_payments...');
            db.run("ALTER TABLE collector_payments ADD COLUMN collected_at DATETIME DEFAULT CURRENT_TIMESTAMP", (err) => {
                if (err) console.error('Error adding collected_at:', err.message);
                else console.log('✅ collected_at added to collector_payments');
            });
        } else {
            console.log('ℹ️ collector_payments already has collected_at');
        }
    });

    // 3. Fix data: If collected_at is null but created_at exists, copy it (for any potentially existing rows)
    db.run("UPDATE collector_payments SET collected_at = created_at WHERE collected_at IS NULL", (err) => {
        if (!err) console.log('✅ Synced collected_at with created_at for existing records');
    });
});

// Wait a bit before closing to ensure operations complete
setTimeout(() => {
    db.close((err) => {
        if (err) console.error(err.message);
        console.log('🎉 Database repair completed');
    });
}, 2000);
