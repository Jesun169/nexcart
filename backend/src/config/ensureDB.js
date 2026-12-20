import { connectDB } from './db.js';
import { seedDefaultData } from './defaultData.js';

let dbPromise = null;

export const ensureDB = () => {
    if (dbPromise) return dbPromise;
    dbPromise = connectDB()
        .then(() => seedDefaultData())
        .catch((err) => {
            dbPromise = null;
            console.error('DB init failed:', err);
            throw err;
        });
    return dbPromise;
};