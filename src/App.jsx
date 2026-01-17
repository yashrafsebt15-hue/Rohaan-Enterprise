import { useState, useEffect } from 'react'
import { DataManager } from './utils/DataManager'
import { PRODUCTS } from './utils/ProductData' // Import static products for seeding
import Layout from './components/Layout/Layout'
import Dashboard from './components/Dashboard/Dashboard'
import CustomerList from './components/Customer/CustomerList'
import CustomerForm from './components/Customer/CustomerForm'
import CustomerDetails from './components/Customer/CustomerDetails'
import TransactionForm from './components/Transaction/TransactionForm'
import ProductManager from './components/Product/ProductManager'
import Ledger from './components/Ledger/Ledger'
import Reports from './components/Reports/Reports'
import WhatsAppLogs from './components/WhatsAppLogs/WhatsAppLogs'
import Settings from './components/Settings/Settings'
import CampaignManager from './components/Campaign/CampaignManager'

import { WhatsAppService } from './services/WhatsAppService'

function App() {
  const [view, setView] = useState('dashboard'); // dashboard, products, sales, reports, history
  // Sub-views for Sales/Customer flow
  const [subView, setSubView] = useState('list'); // list, add-customer, details, add-transaction, edit-customer

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  // Load data on mount
  useEffect(() => {
    // Seed products if not exists
    DataManager.initProducts(PRODUCTS);
    refreshData();
  }, []);

  // Phase 2: Auto-Scheduler for Reminders
  useEffect(() => {
    if (customers.length > 0) {
      checkAutoReminders();
    }
  }, [customers]);

  const checkAutoReminders = async () => {
    const lastRun = localStorage.getItem('WA_AUTO_REMINDER_DATE');
    const today = new Date().toDateString();

    if (lastRun === today) {
      console.log('Auto-Reminders already ran today.');
      return;
    }

    console.log('Running Auto-Reminders Check...');

    // Load Config
    const config = JSON.parse(localStorage.getItem('WA_REMINDER_CONFIG') || '{"enabled": true, "days": [3, 7, 15]}');

    if (!config.enabled) {
      console.log('Auto-Reminders disabled in settings.');
      return;
    }

    let sentCount = 0;

    for (const customer of customers) {
      if (customer.totalDebt <= 0 || !customer.phone) continue;
      if (!customer.lastTransactionDate) continue;

      const lastTxDate = new Date(customer.lastTransactionDate);
      const daysSince = Math.floor((new Date() - lastTxDate) / (1000 * 60 * 60 * 24));

      // Use configured days
      if (config.days.includes(daysSince)) {
        console.log(`Sending Auto-Reminder to ${customer.name} (${daysSince} days overdue)`);
        await WhatsAppService.sendReminder(
          customer.name,
          customer.phone,
          customer.totalDebt,
          `Overdue Balance (${daysSince} days)`
        );
        sentCount++;
      }
    }

    if (sentCount > 0) {
      console.log(`Auto-Scheduler: Sent ${sentCount} reminders.`);
    }

    // Phase 3: Daily Owner Summary
    console.log('Sending Daily Owner Summary...');
    const totalOutstanding = customers.reduce((sum, c) => sum + (c.totalDebt || 0), 0);
    // Calculate Today's Sales (Simple approx using DataManager or just total outstanding for now)
    // For MVP, we send Total Outstanding and Max Overdue
    let maxDays = 0;
    customers.forEach(c => {
      if (c.lastTransactionDate) {
        const days = Math.floor((new Date() - new Date(c.lastTransactionDate)) / (1000 * 60 * 60 * 24));
        if (days > maxDays) maxDays = days;
      }
    });

    await WhatsAppService.sendOwnerSummary(0, totalOutstanding, maxDays);

    localStorage.setItem('WA_AUTO_REMINDER_DATE', today);
  };

  const refreshData = () => {
    setCustomers(DataManager.getCustomers());
    setTransactions(DataManager.getTransactions());
  };

  const handleNavigate = (newView) => {
    setView(newView);
    // Reset sub-view when changing main tabs
    if (newView === 'sales') {
      setSubView('list');
      setSelectedCustomer(null);
    }
  };

  // --- Actions ---

  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setSubView('details');
  };

  const handleSaveCustomer = () => {
    refreshData();
    setSubView(subView === 'edit-customer' ? 'details' : 'list');
    // If we just edited, need to re-fetch selected customer
    if (subView === 'edit-customer') {
      const updated = DataManager.getCustomers().find(c => c.id === selectedCustomer.id);
      setSelectedCustomer(updated);
    }
  };

  const handleSaveTransaction = async (amount = 0) => {
    refreshData();
    const updated = DataManager.getCustomers().find(c => c.id === selectedCustomer.id);
    setSelectedCustomer(updated);

    // Phase 3: Check Credit Limit (if amount provided from TransactionForm)
    // Note: To do this accurately, we'd need the amount passed from handleSaveTransaction callback. 
    // Assuming DataManager already saved it, we check the new total.
    if (updated.totalDebt > (updated.creditLimit || 50000) && updated.phone) {
      console.log('Credit Limit Exceeded - Sending Warning');
      WhatsAppService.sendCreditWarning(
        updated.name,
        updated.phone,
        updated.totalDebt,
        updated.creditLimit || 50000
      );
    }

    setSubView('details');
  };

  // --- Render Helpers ---

  const renderSalesTab = () => {
    if (subView === 'list') {
      return (
        <div className="fade-in">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Sales & Credit Tracking</h2>
          </div>
          <CustomerList
            customers={customers}
            transactions={transactions}
            onSelectCustomer={handleSelectCustomer}
            onAddCustomer={() => setSubView('add-customer')}
          />
        </div>
      );
    }
    if (subView === 'add-customer' || subView === 'edit-customer') {
      return (
        <CustomerForm
          initialData={subView === 'edit-customer' ? selectedCustomer : null}
          onSave={handleSaveCustomer}
          onCancel={() => setSubView(subView === 'edit-customer' ? 'details' : 'list')}
        />
      );
    }
    if (subView === 'details') {
      return (
        <CustomerDetails
          customer={selectedCustomer}
          onBack={() => setSubView('list')}
          onAddTransaction={() => setSubView('add-transaction')}
          onEditCustomer={() => setSubView('edit-customer')}
        />
      );
    }
    if (subView === 'add-transaction') {
      return (
        <TransactionForm
          customer={selectedCustomer}
          onSave={handleSaveTransaction}
          onCancel={() => setSubView('details')}
        />
      );
    }
  };

  return (
    <Layout onViewChange={handleNavigate} currentView={view}>

      {view === 'dashboard' && (
        <Dashboard customers={customers} transactions={transactions} onNavigate={handleNavigate} />
      )}

      {view === 'products' && (
        <ProductManager />
      )}

      {view === 'sales' && renderSalesTab()}

      {view === 'reports' && (
        <Reports transactions={transactions} customers={customers} />
      )}

      {view === 'ledger' && (
        <Ledger transactions={transactions} customers={customers} />
      )}

      {view === 'campaign' && (
        <CampaignManager />
      )}

      {view === 'whatsapp-logs' && (
        <WhatsAppLogs />
      )}

      {view === 'settings' && (
        <Settings />
      )}

    </Layout>
  )
}

export default App
