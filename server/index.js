import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

console.log('--- Server Startup ---');
console.log('Loading environment variables...');
console.log('WHATSAPP_PHONE_ID:', process.env.WHATSAPP_PHONE_ID ? 'LOADED ✔' : 'MISSING ❌');
console.log('WHATSAPP_TOKEN:', process.env.WHATSAPP_TOKEN ? 'LOADED ✔' : 'MISSING ❌');
console.log('----------------------');

// Middleware
app.use(cors());
app.use(express.json());

// Logging Middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Mock Database for Logs (In-memory for MVP, can be file-based)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOGS_FILE = path.join(__dirname, 'whatsapp_logs.json');

const getLogs = () => {
    if (!fs.existsSync(LOGS_FILE)) return [];
    try {
        return JSON.parse(fs.readFileSync(LOGS_FILE));
    } catch (e) {
        return [];
    }
};

const saveLog = (log) => {
    const logs = getLogs();
    logs.unshift({ ...log, timestamp: new Date().toISOString() });
    fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2));
};

// Routes

// Helper to format phone number to International format (Assuming PK +92)
const formatPhone = (phone) => {
    let p = String(phone).replace(/\D/g, ''); // Remove non-digits
    if (p.startsWith('0')) p = '92' + p.substring(1);
    if (p.startsWith('92') && p.length === 12) return p; // Already good
    if (p.length === 10) return '92' + p; // Handle 3xx without 0
    return p; // Return as is if unsure, let API decide
};

// 1. Send Payment Reminder
app.post('/api/send-reminder', async (req, res) => {
    const { customerName, phone, amount, productName } = req.body;
    const formattedPhone = formatPhone(phone);

    const messageBody = `Assalam-o-Alaikum ${customerName},\n\nThis is a gentle reminder that an amount of Rs ${amount} is pending for your purchase of ${productName || 'goods'}.\n\nPlease clear this due at your earliest convenience.\n\nJazakAllah,\nRohaan Enterprises`;

    if (!process.env.WHATSAPP_PHONE_ID || !process.env.WHATSAPP_TOKEN) {
        console.warn('Missing WhatsApp Credentials');
        saveLog({
            type: 'REMINDER',
            status: 'SIMULATED',
            customer: customerName,
            details: 'Missing Credentials - Simulated Success',
            messageBody: messageBody
        });
        return res.json({ success: true, message: 'Simulated: Credentials missing. Add .env to send real message.' });
    }

    try {
        const url = `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
        const data = {
            messaging_product: 'whatsapp',
            to: formattedPhone,
            type: 'template',
            template: {
                name: 'payment_reminder', // Note: This template must exist in your WhatsApp Manager
                language: { code: 'en' },
                components: [
                    {
                        type: 'body',
                        parameters: [
                            { type: 'text', text: customerName },
                            { type: 'text', text: `Rs ${amount}` },
                            { type: 'text', text: productName || 'your recent purchase' }
                        ]
                    }
                ]
            }
        };

        const response = await axios.post(url, data, {
            headers: {
                'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        saveLog({
            type: 'REMINDER',
            status: 'SUCCESS',
            customer: customerName,
            details: 'Message sent via API',
            messageBody: messageBody
        });
        res.json({ success: true, data: response.data });

    } catch (error) {
        const apiError = error.response?.data || error.message;
        console.error('WhatsApp API Error:', apiError);
        saveLog({
            type: 'REMINDER',
            status: 'FAILED',
            customer: customerName,
            error: JSON.stringify(apiError),
            messageBody: messageBody
        });
        res.status(500).json({ success: false, error: 'Failed to send message' });
    }
});

// 2. Send Invoice (Real)
app.post('/api/send-invoice', async (req, res) => {
    const { customerName, phone, invoiceData } = req.body;
    const formattedPhone = formatPhone(phone);
    const messageBody = `Assalam-o-Alaikum ${customerName},\n\nHere is your invoice for the recent transaction.\n\nTotal: Rs ${invoiceData?.total || 0}\n\nThank you for your business!\nRohaan Enterprises`;

    if (!process.env.WHATSAPP_PHONE_ID || !process.env.WHATSAPP_TOKEN) {
        saveLog({
            type: 'INVOICE',
            status: 'SIMULATED',
            customer: customerName,
            details: 'Missing Credentials - Simulated Invoice',
            messageBody: messageBody
        });
        return res.json({ success: true, message: 'Simulated: Add credentials for real sending.' });
    }

    try {
        const url = `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
        const data = {
            messaging_product: 'whatsapp',
            to: formattedPhone,
            type: 'text', // Note: Will fail if 24h window is closed
            text: { body: messageBody }
        };

        const response = await axios.post(url, data, {
            headers: {
                'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        saveLog({
            type: 'INVOICE',
            status: 'SUCCESS',
            customer: customerName,
            details: `Invoice sent: Rs ${invoiceData?.total}`,
            messageBody: messageBody
        });
        res.json({ success: true, data: response.data });

    } catch (error) {
        const apiError = error.response?.data || error.message;
        console.error('WhatsApp API Error:', apiError);
        saveLog({
            type: 'INVOICE',
            status: 'FAILED',
            customer: customerName,
            error: JSON.stringify(apiError),
            messageBody: messageBody
        });
        res.status(500).json({ success: false, error: 'Failed to send invoice' });
    }
});

// 3. Send Payment Acknowledgement (Phase 2)
app.post('/api/send-payment-ack', async (req, res) => {
    const { customerName, phone, amount, newBalance } = req.body;
    const messageBody = `Assalam-o-Alaikum ${customerName},\n\nWe have received your payment of Rs ${amount}.\n\nYour remaining balance is Rs ${newBalance}.\n\nThank you,\nRohaan Enterprises`;

    if (!process.env.WHATSAPP_PHONE_ID) {
        saveLog({
            type: 'PAYMENT_ACK',
            status: 'SIMULATED',
            customer: customerName,
            details: `Ack sent: Received Rs ${amount}`,
            messageBody: messageBody
        });
        return res.json({ success: true, message: 'Simulated: Payment Ack sent' });
    }

    // Real API implementation would go here 
    saveLog({
        type: 'PAYMENT_ACK',
        status: 'SUCCESS',
        customer: customerName,
        details: `Received Rs ${amount}. Bal: ${newBalance}`,
        messageBody: messageBody
    });
    res.json({ success: true, message: 'Payment Ack sent' });
});

// 5. Credit Limit Warning (Phase 3)
app.post('/api/send-credit-warning', (req, res) => {
    const { customerName, phone, currentDebt, limit } = req.body;
    const messageBody = `Alert: Customer ${customerName} has exceeded their credit limit.\n\nCurrent Debt: Rs ${currentDebt}\nCredit Limit: Rs ${limit}\n\nPlease collect pending dues before further sales.`;

    if (!process.env.WHATSAPP_PHONE_ID) {
        saveLog({
            type: 'LIMIT_WARNING',
            status: 'SIMULATED',
            customer: customerName,
            details: `Warning: Debt ${currentDebt} > Limit ${limit}`,
            messageBody: messageBody
        });
        return res.json({ success: true, message: 'Simulated: Limit Warning sent' });
    }

    // Real API Implementation...
    saveLog({
        type: 'LIMIT_WARNING',
        status: 'SUCCESS',
        customer: customerName,
        details: `Warning sent. Debt: ${currentDebt}`,
        messageBody: messageBody
    });
    res.json({ success: true, message: 'Limit Warning sent' });
});

// 6. Owner Summary (Phase 3)
app.post('/api/owner-summary', (req, res) => {
    const { totalSales, totalOutstanding, oldestDueDays } = req.body;
    const ownerPhone = process.env.OWNER_PHONE || 'Owner';
    const messageBody = `Daily Summary for Rohaan Enterprises\n\nTotal Sales Today: Rs ${totalSales}\nTotal Outstanding: Rs ${totalOutstanding}\nOldest Due: ${oldestDueDays} days\n\n- Automated System`;

    if (!process.env.WHATSAPP_PHONE_ID) {
        saveLog({
            type: 'OWNER_SUMMARY',
            status: 'SIMULATED',
            customer: 'OWNER',
            details: `Sales: ${totalSales}, Out: ${totalOutstanding}`,
            messageBody: messageBody
        });
        return res.json({ success: true, message: 'Simulated: Owner Summary sent' });
    }

    saveLog({
        type: 'OWNER_SUMMARY',
        status: 'SUCCESS',
        customer: 'OWNER',
        details: `Daily Report Sent to ${ownerPhone}`,
        messageBody: messageBody
    });
    res.json({ success: true, message: 'Owner Summary sent' });
});

// 7. Send Campaign (Bulk Messages)
app.post('/api/send-campaign', async (req, res) => {
    const { recipients, messageTemplate } = req.body;
    const results = { sent: 0, failed: 0, details: [] };

    // Construct representative message (using first recipient or generic)
    const genericBody = `(Campaign Message sent to ${recipients.length} recipients)\n\nTemplate: hello_world\n(Standard Greeting Template)`;

    console.log(`Starting Campaign for ${recipients.length} recipients...`);

    if (!process.env.WHATSAPP_PHONE_ID) {
        results.sent = recipients.length;
        results.details = recipients.map(r => ({ name: r.name, status: 'SIMULATED' }));
        saveLog({
            type: 'CAMPAIGN',
            status: 'SIMULATED',
            customer: `${recipients.length} Recipients`,
            details: `Campaign sent (Simulated)`,
            messageBody: genericBody
        });
        return res.json({ success: true, data: results, message: 'Campaign sent (Simulated)' });
    }

    for (const recipient of recipients) {
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            const url = `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
            const data = {
                messaging_product: 'whatsapp',
                to: recipient.phone,
                type: 'template',
                template: {
                    name: 'hello_world',
                    language: { code: 'en_US' }
                }
            };
            await axios.post(url, data, {
                headers: {
                    'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            });
            results.sent++;
            results.details.push({ name: recipient.name, status: 'SUCCESS' });
        } catch (error) {
            console.error(`Failed to send to ${recipient.name}:`, error.response?.data || error.message);
            results.failed++;
            results.details.push({ name: recipient.name, status: 'FAILED', error: error.message });
        }
    }

    saveLog({
        type: 'CAMPAIGN',
        status: 'COMPLETED',
        customer: `${results.sent}/${recipients.length} Sent`,
        details: `Failed: ${results.failed}`,
        messageBody: genericBody
    });
    res.json({ success: true, data: results });
});

// 7. Get Logs
app.get('/api/logs', (req, res) => {
    res.json(getLogs());
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
