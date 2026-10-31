import { PaymentProvider } from './types.ts';
import { RazorpayProvider } from './razorpayProvider.ts';
import { TestSandboxProvider } from './testSandboxProvider.ts';

let defaultProviderInstance: PaymentProvider | null = null;

export function getPaymentProvider(requestedProvider?: string): PaymentProvider {
  const providerName = (requestedProvider || process.env.PAYMENT_PROVIDER || 'razorpay').toLowerCase();

  if (providerName === 'test' || providerName === 'test_sandbox') {
    return new TestSandboxProvider();
  }

  // Default to Razorpay provider
  if (!defaultProviderInstance) {
    defaultProviderInstance = new RazorpayProvider();
  }
  return defaultProviderInstance;
}
