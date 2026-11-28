/**
 * MCP Hub Frontend REST API Client
 * Connects the UI to Node.js / Express backend endpoints with JWT Authorization
 */

const API_BASE_URL = '/api';

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = typeof window !== 'undefined' ? localStorage.getItem('mcphub_token') : null;
  }

  public setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('mcphub_token', token);
      } else {
        localStorage.removeItem('mcphub_token');
      }
    }
  }

  public getToken(): string | null {
    return this.token;
  }

  private async request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error ${response.status}`);
    }

    return data;
  }

  // --- Auth APIs ---
  public async login(credentials: { email?: string; phone?: string; password?: string; role?: string }) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.token) {
      this.setToken(res.token);
    }
    return res;
  }

  public async register(payload: any) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.token) {
      this.setToken(res.token);
    }
    return res;
  }

  public async sendOtp(payload: { phone?: string; email?: string }) {
    return this.request('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async verifyOtp(payload: { phone?: string; email?: string; otp: string }) {
    return this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async getMe() {
    return this.request('/auth/me');
  }

  public async updateProfile(payload: { fullName?: string; phone?: string; avatarUrl?: string }) {
    return this.request('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  public logout() {
    this.setToken(null);
  }

  // --- Crop Listings APIs ---
  public async getCrops(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/crops${query ? `?${query}` : ''}`);
  }

  public async getCropById(id: string) {
    return this.request(`/crops/${id}`);
  }

  public async createCrop(cropData: any) {
    return this.request('/crops', {
      method: 'POST',
      body: JSON.stringify(cropData),
    });
  }

  public async deleteCrop(id: string) {
    return this.request(`/crops/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Market Prices APIs (AGMARKNET Government Integrated) ---
  public async getMarketPrices(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/market-prices${query ? `?${query}` : ''}`);
  }

  public async getMarketPricesLiveStatus() {
    return this.request('/market-prices/live-status');
  }

  public async syncMarketPrices() {
    return this.request('/market-prices/sync', {
      method: 'POST',
    });
  }

  public async getMarketPriceHistory(commodity: string, days: number = 7) {
    return this.request(`/market-prices/history/${commodity}?days=${days}`);
  }

  public async getMandis() {
    return this.request('/market-prices/mandis');
  }

  // --- Offers & Bids APIs ---
  public async getOffers() {
    return this.request('/offers');
  }

  public async createOffer(offerData: any) {
    return this.request('/offers', {
      method: 'POST',
      body: JSON.stringify(offerData),
    });
  }

  public async acceptOffer(offerId: string) {
    return this.request(`/offers/${offerId}/accept`, {
      method: 'POST',
    });
  }

  public async counterOffer(offerId: string, counterPrice: number, notes?: string) {
    return this.request(`/offers/${offerId}/counter`, {
      method: 'POST',
      body: JSON.stringify({ counterPrice, notes }),
    });
  }

  public async rejectOffer(offerId: string) {
    return this.request(`/offers/${offerId}/reject`, {
      method: 'POST',
    });
  }

  // --- Orders & Escrow APIs ---
  public async getOrders() {
    return this.request('/orders');
  }

  public async getOrderById(id: string) {
    return this.request(`/orders/${id}`);
  }

  public async getGatePass(orderId: string) {
    return this.request(`/orders/${orderId}/gate-pass`);
  }

  public async getInvoice(orderId: string) {
    return this.request(`/orders/${orderId}/invoice`);
  }

  public async advanceEscrowMilestone(orderId: string) {
    return this.request(`/escrow/order/${orderId}/advance`, {
      method: 'POST',
    });
  }

  public async getEscrowSummary() {
    return this.request('/escrow/summary');
  }

  // --- Profiles & Directory APIs ---
  public async getFarmers(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/farmers${query ? `?${query}` : ''}`);
  }

  public async updateFarmerProfile(data: any) {
    return this.request('/farmers/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  public async getBuyers(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/buyers${query ? `?${query}` : ''}`);
  }

  public async updateBuyerProfile(data: any) {
    return this.request('/buyers/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // --- Messages APIs ---
  public async getMessages(conversationId?: string) {
    if (conversationId) {
      return this.request(`/messages/${conversationId}`);
    }
    return this.request('/messages');
  }

  public async sendMessage(payload: any) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // --- Notifications APIs ---
  public async getNotifications() {
    return this.request('/notifications');
  }

  public async markNotificationRead(id: string) {
    return this.request(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  public async markAllNotificationsRead() {
    return this.request('/notifications/mark-all-read', {
      method: 'POST',
    });
  }

  // --- Analytics APIs ---
  public async getFarmerAnalytics() {
    return this.request('/analytics/farmer');
  }

  public async getMandiAnalytics() {
    return this.request('/analytics/mandi');
  }

  public async getBuyerAnalytics() {
    return this.request('/analytics/buyer');
  }
}

export const api = new ApiClient();
