import { useState, useEffect } from 'react';
import { Invoice, billingService, BillingFilters } from '../services/billingService';

export const useBilling = (filters: BillingFilters = {}) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await billingService.getInvoices(filters);
      setInvoices(response.results);
      setPagination({
        count: response.count,
        next: response.next,
        previous: response.previous,
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [JSON.stringify(filters)]);

  const createInvoice = async (invoiceData: any) => {
    try {
      const newInvoice = await billingService.createInvoice(invoiceData);
      setInvoices(prev => [newInvoice, ...prev]);
      return newInvoice;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const updateInvoice = async (id: string, invoiceData: any) => {
    try {
      const updatedInvoice = await billingService.updateInvoice(id, invoiceData);
      setInvoices(prev => prev.map(i => i.id === id ? updatedInvoice : i));
      return updatedInvoice;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const deleteInvoice = async (id: string) => {
    try {
      await billingService.deleteInvoice(id);
      setInvoices(prev => prev.filter(i => i.id !== id));
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const markAsPaid = async (id: string, amount?: number) => {
    try {
      const updatedInvoice = await billingService.markAsPaid(id, amount);
      setInvoices(prev => prev.map(i => i.id === id ? updatedInvoice : i));
      return updatedInvoice;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const sendInvoice = async (id: string, email?: string) => {
    try {
      await billingService.sendInvoice(id, email);
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const generatePDF = async (id: string) => {
    try {
      const result = await billingService.generatePDF(id);
      return result.pdf_url;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  return {
    invoices,
    loading,
    error,
    pagination,
    refetch: fetchInvoices,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    markAsPaid,
    sendInvoice,
    generatePDF
  };
};