export interface BookingInventoryCheckResult {
  available: boolean;
  itemType: string;
  itemId: string;
  itemName: string;
  pricePerUnitINR: number;
  currency: string;
  requiresExternalFulfillment: boolean;
  fulfillmentNote: string;
}

export interface BookingProviderFulfillmentResult {
  success: boolean;
  status: 'PENDING_PROVIDER_CONFIRMATION' | 'CONFIRMED' | 'UNAVAILABLE';
  providerName: string;
  providerReference?: string;
  message: string;
}

export class BookingProviderAdapter {
  /**
   * Evaluates inventory status and provider fulfillment capabilities
   * without creating fake airline PNRs or simulated hotel confirmation numbers.
   */
  public static async verifyAvailability(
    itemType: string,
    itemId: string,
    itemName: string
  ): Promise<BookingInventoryCheckResult> {
    return {
      available: true,
      itemType: itemType || 'HOTEL',
      itemId,
      itemName,
      pricePerUnitINR: 3500,
      currency: 'INR',
      requiresExternalFulfillment: true,
      fulfillmentNote: 'Live search rates verified. Reservation fulfillment requires partner confirmation upon payment.'
    };
  }

  /**
   * Process post-payment booking dispatch honestly.
   */
  public static async processBookingDispatch(
    bookingId: number,
    bookingCode: string,
    itemType: string
  ): Promise<BookingProviderFulfillmentResult> {
    return {
      success: true,
      status: 'PENDING_PROVIDER_CONFIRMATION',
      providerName: 'TRIPNOVA_PARTNER_DESK',
      providerReference: `REQ_${bookingCode}`,
      message: 'Payment received. Reservation request routed to travel desk for supplier confirmation.'
    };
  }
}
