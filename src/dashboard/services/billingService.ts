import { djangoApiService } from './djangoApiService';

export interface Invoice {
    id: string;
    patient: string;
    invoice_number: string;
    date: string;
    due_date: string;
    status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
    total_amount: number;
    paid_amount: number;
    notes: string;
    items: InvoiceItem[];
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface InvoiceItem {
    id: string;
    appointment?: string;
    description: string;
    quantity: number;
    unit_price: number;
    total_price: number;
}

export interface InvoiceCreateData {
    patient: string;
    date: string;
    due_date: string;
    items: Omit<InvoiceItem, 'id'>[];
    notes?: string;
}

export interface BillingFilters {
    patient?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
    search?: string;
    page?: number;
    page_size?: number;
}

class BillingService {
private endpoint = '/billing/invoices/';

async getInvoices(filters: BillingFilters = {}) {
    return djangoApiService.getList<Invoice>(this.endpoint, filters);
}

async getInvoice(id: string) {
    return djangoApiService.getById<Invoice>(this.endpoint, id);
}

async createInvoice(data: InvoiceCreateData) {
    return djangoApiService.create<Invoice, InvoiceCreateData>(this.endpoint, data);
  }
  
  async updateInvoice(id: string, data: Partial<Invoice>) {
    return djangoApiService.partialUpdate<Invoice>(this.endpoint, id, data);
  }
  

async deleteInvoice(id: string) {
    return djangoApiService.delete(this.endpoint, id);
}


async markAsPaid(id: string, amount?: number) {
    return djangoApiService.customAction<Invoice>(
    `${this.endpoint}${id}/`,
    'mark_paid',
    { amount },
    'POST'
    );

}


async sendInvoice(id: string, email?: string) {
    return djangoApiService.customAction<{success: boolean}>(
    `${this.endpoint}${id}/`,
    'send',
    { email },
    'POST'
    );
}

async generatePDF(id: string) {
    return djangoApiService.customAction<{pdf_url: string}>(
        `${this.endpoint}${id}/`,
        'generate_pdf',
        {},
        'POST'
    );
}

async getStatistics(period: 'month' | 'quarter' | 'year' = 'month') {
    return djangoApiService.customAction<{
        total_revenue: number;
        paid_revenue: number;
        pending_revenue: number;
        invoices_count: number;
    }>(
        this.endpoint,
        'statistics',
        { period },
        'GET'
    );
}

async getPatientInvoices(patientId: string) {
    return this.getInvoices({ patient: patientId });
}
}

export const billingService = new BillingService();