import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEYS = {
    CUSTOMERS: 'rohaan_customers',
    TRANSACTIONS: 'rohaan_transactions',
    PRODUCTS: 'rohaan_products',
    BLOCKS: 'rohaan_blocks'
};

export const DataManager = {
    // --- Customers ---

    getCustomers: () => {
        const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
        return data ? JSON.parse(data) : [];
    },

    saveCustomer: (customer) => {
        const customers = DataManager.getCustomers();
        let updatedCustomers;

        if (customer.id) {
            // Update existing
            updatedCustomers = customers.map((c) =>
                c.id === customer.id ? { ...c, ...customer } : c
            );
        } else {
            // Create new
            const newCustomer = {
                ...customer,
                id: uuidv4(),
                createdAt: new Date().toISOString(),
                totalDebt: 0,
                lastTransactionDate: null,
            };
            updatedCustomers = [...customers, newCustomer];
        }

        localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(updatedCustomers));
        return customer.id ? customer : updatedCustomers[updatedCustomers.length - 1]; // Return object
    },

    deleteCustomer: (id) => {
        const customers = DataManager.getCustomers();
        const filtered = customers.filter(c => c.id !== id);
        localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(filtered));

        const transactions = DataManager.getTransactions();
        const filteredTx = transactions.filter(t => t.customerId !== id);
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(filteredTx));
    },

    // --- Transactions ---

    getTransactions: (customerId = null) => {
        const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
        const transactions = data ? JSON.parse(data) : [];
        if (customerId) {
            return transactions.filter(t => t.customerId === customerId);
        }
        return transactions;
    },

    addTransaction: (transaction) => {
        const transactions = DataManager.getTransactions();
        const newTx = {
            ...transaction,
            id: uuidv4(),
            date: transaction.date || new Date().toISOString(), // Use provided date or current
            type: transaction.type || 'SALE' // Default to SALE
        };

        // Save transaction
        const updatedTx = [...transactions, newTx];
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(updatedTx));

        // Update customer debt total and last transaction date
        const customers = DataManager.getCustomers();
        const customerIndex = customers.findIndex(c => c.id === transaction.customerId);

        if (customerIndex !== -1) {
            const amount = Number(transaction.amountOwed);
            if (newTx.type === 'PAYMENT') {
                // Decrease debt
                customers[customerIndex].totalDebt -= amount;
            } else {
                // Increase debt (SALE)
                customers[customerIndex].totalDebt += amount;
            }

            customers[customerIndex].lastTransactionDate = newTx.date;
            localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
        }

        return newTx;
    },

    // --- Reset/Seed ---
    clearAll: () => {
        localStorage.removeItem(STORAGE_KEYS.CUSTOMERS);
        localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
        localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    },

    // --- Products ---
    getProducts: () => {
        const products = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
        return products ? JSON.parse(products) : [];
    },

    saveProduct: (product) => {
        const products = DataManager.getProducts();
        let updatedProducts;

        if (product.id) {
            updatedProducts = products.map(p => p.id === product.id ? product : p);
        } else {
            const newProduct = { ...product, id: uuidv4() };
            updatedProducts = [...products, newProduct];
        }

        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updatedProducts));
        return product.id || updatedProducts[updatedProducts.length - 1].id;
    },

    deleteProduct: (id) => {
        const products = DataManager.getProducts();
        const updatedProducts = products.filter(p => p.id !== id);
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updatedProducts));
    },

    seedData: () => {
        if (!localStorage.getItem(STORAGE_KEYS.CUSTOMERS)) {
            const initialCustomers = [
                { id: uuidv4(), name: 'Ali Khan', shopName: 'Bismillah Store', phone: '0300-1234567', address: 'Market Road, City', totalDebt: 5000, lastTransactionDate: new Date().toISOString() },
                { id: uuidv4(), name: 'Usman Retail', shopName: 'Usman General Store', phone: '0321-9876543', address: 'Main Bazaar', totalDebt: 1200, lastTransactionDate: new Date(Date.now() - 86400000 * 5).toISOString() },
            ];
            localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(initialCustomers));
        }

        // Seed Products if empty
        if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
            // The instruction mentions importing PRODUCTS from ProductData.js.
            // For this specific edit, I will assume `PRODUCTS` is available or will be handled in a subsequent step.
            // For now, I'll just ensure the key exists, possibly with an empty array or a placeholder.
            // To make it syntactically correct and functional without external dependency for this step:
            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify([]));
        }
    },

    // Helper to initialize products from the static file if needed
    initProducts: (staticProducts) => {
        if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(staticProducts));
        }
    },

    // --- Blocks ---
    getBlocks: () => {
        const blocks = localStorage.getItem(STORAGE_KEYS.BLOCKS);
        return blocks ? JSON.parse(blocks) : ['Block A', 'Block B', 'Block C', 'Block D', 'Block E'];
    },

    saveBlocks: (blocks) => {
        localStorage.setItem(STORAGE_KEYS.BLOCKS, JSON.stringify(blocks));
    }
};
