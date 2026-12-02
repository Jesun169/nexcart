import express from 'express';
import { Webhook } from 'svix';
import { User } from '../models/User.js'; // Assume you have a User model

const router = express.Router();

// Must use express.raw to get the raw body, otherwise signature verification will fail
router.post('/clerk', express.raw({ type: 'application/json' }), async (req, res) => {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
        return res.status(400).json({ error: 'Missing webhook secret' });
    }

    // Get Svix headers for verification
    const svix_id = req.headers['svix-id'];
    const svix_timestamp = req.headers['svix-timestamp'];
    const svix_signature = req.headers['svix-signature'];

    if (!svix_id || !svix_timestamp || !svix_signature) {
        return res.status(400).json({ error: 'Missing Svix headers' });
    }

    const payload = req.body.toString();
    const wh = new Webhook(WEBHOOK_SECRET);
    let evt;

    try {
        evt = wh.verify(payload, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        });
    } catch (err) {
        console.error('Webhook verification failed', err);
        return res.status(400).json({ error: 'Invalid signature' });
    }

    // Handle event: user created or updated
    if (evt.type === 'user.created' || evt.type === 'user.updated') {
        const { id, email_addresses, first_name, last_name, public_metadata } = evt.data;

        try {
            // Upsert into MongoDB (create if not exists, update if exists)
            await User.findOneAndUpdate(
                { clerkId: id },
                {
                    clerkId: id,
                    email: email_addresses[0]?.email_address,
                    name: `${first_name || ''} ${last_name || ''}`.trim() || 'User',
                    role: public_metadata?.role || 'customer',
                },
                { upsert: true, new: true }
            );
            console.log(`User ${id} synced to MongoDB`);
        } catch (dbErr) {
            console.error('Failed to sync user to DB', dbErr);
            return res.status(500).json({ error: 'DB sync failed' });
        }
    }

    res.json({ received: true });
});

export default router;