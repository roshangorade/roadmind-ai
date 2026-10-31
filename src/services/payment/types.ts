export interface CreateOrderParams {
  bookingId: number;
  bookingCode: string;
  amountPaise: number;
  currency?: string;
  userEmail: string;
  userName?: string;
  userPhone?: string;
  notes?: Record<string, string>;
}

export interface CreateOrderResult {
  success: boolean;
  provider: string;
  providerOrderId: string;
  amountPaise: number;
  amountINR: number;
  currency: string;
  keyId?: string;
  isTestMode: boolean;
  error?: string;
}

export interface VerifyPaymentParams {
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface VerifyPaymentResult {
  verified: boolean;
  provider: string;
  providerOrderId: string;
  providerPaymentId: string;
  error?: string;
}

export interface VerifyWebhookParams {
  rawBody: string | Buffer;
  signature: string;
}

export interface WebhookEventPayload {
  provider: string;
  eventId: string;
  eventType: string;
  providerOrderId?: string;
  providerPaymentId?: string;
  amountPaise?: number;
  currency?: string;
  status?: string;
  rawPayload: any;
}

export interface VerifyWebhookResult {
  isValid: boolean;
  event?: WebhookEventPayload;
  error?: string;
}

export interface RefundParams {
  providerPaymentId: string;
  amountPaise?: number;
  reason?: string;
  notes?: Record<string, string>;
}

export interface RefundResult {
  success: boolean;
  providerRefundId?: string;
  amountPaise?: number;
  status: 'PENDING' | 'PROCESSED' | 'FAILED' | 'UNAVAILABLE';
  error?: string;
  message?: string;
}

export interface PaymentStatusResult {
  status: 'CREATED' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'UNKNOWN';
  amountPaise?: number;
  currency?: string;
  paidAt?: Date;
}

export interface PaymentProvider {
  name: string;
  isConfigured(): boolean;
  createOrder(params: CreateOrderParams): Promise<CreateOrderResult>;
  verifyPayment(params: VerifyPaymentParams): Promise<VerifyPaymentResult>;
  verifyWebhook(params: VerifyWebhookParams): Promise<VerifyWebhookResult>;
  refundPayment(params: RefundParams): Promise<RefundResult>;
  getPaymentStatus(providerOrderId: string, providerPaymentId?: string): Promise<PaymentStatusResult>;
}
