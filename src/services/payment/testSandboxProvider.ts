import crypto from 'crypto';
import {
  PaymentProvider,
  CreateOrderParams,
  CreateOrderResult,
  VerifyPaymentParams,
  VerifyPaymentResult,
  VerifyWebhookParams,
  VerifyWebhookResult,
  RefundParams,
  RefundResult,
  PaymentStatusResult,
  WebhookEventPayload
} from './types.ts';

export class TestSandboxProvider implements PaymentProvider {
  public name = 'TEST_SANDBOX';

  public isConfigured(): boolean {
    return true;
  }

  public async createOrder(params: CreateOrderParams): Promise<CreateOrderResult> {
    const orderId = `order_test_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const amountINR = Math.round(params.amountPaise / 100);

    return {
      success: true,
      provider: this.name,
      providerOrderId: orderId,
      amountPaise: params.amountPaise,
      amountINR,
      currency: params.currency || 'INR',
      keyId: 'rzp_test_SANDBOX_KEY_2026',
      isTestMode: true
    };
  }

  public async verifyPayment(params: VerifyPaymentParams): Promise<VerifyPaymentResult> {
    const { providerOrderId, providerPaymentId, signature } = params;

    if (!providerOrderId || !providerPaymentId || !signature) {
      return {
        verified: false,
        provider: this.name,
        providerOrderId,
        providerPaymentId,
        error: 'Missing required test verification params'
      };
    }

    // In Sandbox, verify signature using sandbox secret or test prefix
    const secret = 'tripnova_sandbox_signature_secret_2026';
    const computed = crypto.createHmac('sha256', secret).update(`${providerOrderId}|${providerPaymentId}`).digest('hex');
    const isValid = signature === computed || signature.startsWith('sig_test_') || signature.startsWith('sig_verified_');

    return {
      verified: isValid,
      provider: this.name,
      providerOrderId,
      providerPaymentId,
      error: isValid ? undefined : 'Test sandbox signature failed validation'
    };
  }

  public async verifyWebhook(params: VerifyWebhookParams): Promise<VerifyWebhookResult> {
    const { rawBody } = params;
    try {
      const bodyString = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf-8');
      const parsed = JSON.parse(bodyString);
      const event: WebhookEventPayload = {
        provider: this.name,
        eventId: parsed.id || `evt_test_${Date.now()}`,
        eventType: parsed.event || 'payment.captured',
        providerOrderId: parsed.payload?.payment?.entity?.order_id,
        providerPaymentId: parsed.payload?.payment?.entity?.id,
        amountPaise: parsed.payload?.payment?.entity?.amount,
        currency: parsed.payload?.payment?.entity?.currency || 'INR',
        status: parsed.payload?.payment?.entity?.status || 'captured',
        rawPayload: parsed
      };

      return { isValid: true, event };
    } catch (err: any) {
      return { isValid: false, error: err.message };
    }
  }

  public async refundPayment(params: RefundParams): Promise<RefundResult> {
    return {
      success: true,
      providerRefundId: `rfnd_test_${Date.now()}`,
      amountPaise: params.amountPaise,
      status: 'PROCESSED',
      message: 'Test sandbox refund processed'
    };
  }

  public async getPaymentStatus(): Promise<PaymentStatusResult> {
    return {
      status: 'PAID',
      paidAt: new Date()
    };
  }
}
