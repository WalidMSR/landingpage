import { djangoApiService } from './djangoApiService';

export interface Report {
  id: string;
  patient: string;
  appointment?: string;
  report_type: 'session' | 'evaluation' | 'diagnostic' | 'standard';
  title: string;
  content: string;
  status: 'draft' | 'completed' | 'sent';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ReportCreateData {
  patient: string;
  appointment?: string;
  report_type: 'session' | 'evaluation' | 'diagnostic' | 'standard';
  title: string;
  content: string;
  status?: 'draft' | 'completed';
}

export interface ReportFilters {
  patient?: string;
  report_type?: string;
  status?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

class ReportsService {
  private endpoint = '/reports/';

  async getReports(filters: ReportFilters = {}) {
    return djangoApiService.getList<Report>(this.endpoint, filters);
  }

  async getReport(id: string) {
    return djangoApiService.getById<Report>(this.endpoint, id);
  }

  async createReport(data: ReportCreateData) {
    return djangoApiService.create<Report>(this.endpoint, data);
  }

  async updateReport(id: string, data: Partial<ReportCreateData>) {
    return djangoApiService.partialUpdate<Report>(this.endpoint, id, data);
  }

  async deleteReport(id: string) {
    return djangoApiService.delete(this.endpoint, id);
  }

  async generatePDF(id: string) {
    return djangoApiService.customAction<{pdf_url: string}>(
      `${this.endpoint}${id}/`,
      'generate_pdf',
      {},
      'POST'
    );
  }

  async sendReport(id: string, recipients: string[]) {
    return djangoApiService.customAction<{success: boolean}>(
      `${this.endpoint}${id}/`,
      'send',
      { recipients },
      'POST'
    );
  }

  async getReportTemplates() {
    return djangoApiService.customAction<any[]>(
      this.endpoint,
      'templates',
      {},
      'GET'
    );
  }

  async getPatientReports(patientId: string) {
    return this.getReports({ patient: patientId });
  }
}

export const reportsService = new ReportsService();