const API_URL = 'http://localhost:3001/api';

export const WhatsAppService = {
    // Send Payment Reminder
    sendReminder: async (customerName, phone, amount, productName) => {
        try {
            const response = await fetch(`${API_URL}/send-reminder`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ customerName, phone, amount, productName })
            });
            return await response.json();
        } catch (error) {
            console.error("WhatsApp Service Error:", error);
            return { success: false, error: 'Network Error' };
        }
    },

    // Send Invoice (Stub for Phase 1)
    sendInvoice: async (customerName, phone, invoiceData) => {
        try {
            const response = await fetch(`${API_URL}/send-invoice`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ customerName, phone, invoiceData })
            });
            return await response.json();
        } catch (error) {
            return { success: false, error: 'Network Error' };
        }
    },

    // Send Payment Confirmation (Phase 2)
    sendPaymentReceived: async (customerName, phone, amount, newBalance) => {
        try {
            const response = await fetch(`${API_URL}/send-payment-ack`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ customerName, phone, amount, newBalance })
            });
            return await response.json();
        } catch (error) {
            return { success: false, error: 'Network Error' };
        }
    },

    // Credit Limit Warning (Phase 3)
    sendCreditWarning: async (customerName, phone, currentDebt, limit) => {
        try {
            const response = await fetch(`${API_URL}/send-credit-warning`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ customerName, phone, currentDebt, limit })
            });
            return await response.json();
        } catch (error) {
            return { success: false, error: 'Network Error' };
        }
    },

    // Daily Owner Summary (Phase 3)
    sendOwnerSummary: async (totalSales, totalOutstanding, oldestDueDays) => {
        try {
            const response = await fetch(`${API_URL}/owner-summary`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ totalSales, totalOutstanding, oldestDueDays })
            });
            return await response.json();
        } catch (error) {
            return { success: false, error: 'Network Error' };
        }
    }
};
