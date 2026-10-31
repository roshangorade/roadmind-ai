import { db } from '../db/index.ts';
import { coupons } from '../db/schema.ts';
import { eq } from 'drizzle-orm';

export interface PricingCalculationInput {
  booking: {
    id: number;
    bookingCode: string;
    totalAmountINR: number;
    roomsCount?: number | null;
    guestsCount?: number | null;
    bookingType?: string | null;
    itemType?: string | null;
    checkIn?: string | null;
    checkOut?: string | null;
    itemName: string;
  };
  couponCode?: string | null;
}

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  discountINR: number;
  discountType?: string;
  discountValue?: number;
  description?: string;
  reason?: string;
}

export interface PriceBreakdown {
  subtotalINR: number;
  nightsCount: number;
  roomsCount: number;
  ratePerNightPerRoomINR: number;
  couponDiscountINR: number;
  couponCodeApplied: string | null;
  couponDetails?: {
    code: string;
    description: string;
    discountType: string;
    discountValue: number;
  } | null;
  taxRatePercent: number;
  taxAmountINR: number;
  finalAmountINR: number;
  finalAmountPaise: number;
  currency: string;
}

export class PricingService {
  /**
   * Server-Side Coupon Validator against PostgreSQL database
   */
  public static async validateCoupon(
    code: string,
    subtotalINR: number,
    bookingType: string = 'HOTEL'
  ): Promise<CouponValidationResult> {
    if (!code || code.trim() === '') {
      return { valid: false, code: '', discountINR: 0 };
    }

    const cleanCode = code.trim().toUpperCase();

    try {
      const couponRecords = await db
        .select()
        .from(coupons)
        .where(eq(coupons.code, cleanCode))
        .limit(1);

      if (couponRecords.length === 0) {
        return {
          valid: false,
          code: cleanCode,
          discountINR: 0,
          reason: 'Coupon code does not exist.'
        };
      }

      const cp = couponRecords[0];

      if (cp.isActive !== 'true') {
        return {
          valid: false,
          code: cleanCode,
          discountINR: 0,
          reason: 'This coupon is no longer active.'
        };
      }

      if (cp.expiresAt && new Date(cp.expiresAt) < new Date()) {
        return {
          valid: false,
          code: cleanCode,
          discountINR: 0,
          reason: 'This coupon has expired.'
        };
      }

      if (cp.usageLimit && (cp.usedCount || 0) >= cp.usageLimit) {
        return {
          valid: false,
          code: cleanCode,
          discountINR: 0,
          reason: 'Coupon usage limit has been reached.'
        };
      }

      const applicable = (cp.applicableType || 'ALL').toUpperCase();
      const bType = (bookingType || 'HOTEL').toUpperCase();
      if (applicable !== 'ALL' && applicable !== bType) {
        return {
          valid: false,
          code: cleanCode,
          discountINR: 0,
          reason: `This coupon is only applicable for ${applicable} reservations.`
        };
      }

      const minAmount = cp.minBookingAmountINR || 0;
      if (subtotalINR < minAmount) {
        return {
          valid: false,
          code: cleanCode,
          discountINR: 0,
          reason: `Minimum booking value of ₹${minAmount.toLocaleString('en-IN')} required for this coupon.`
        };
      }

      let discountINR = 0;
      if (cp.discountType === 'PERCENTAGE') {
        const rawDiscount = Math.round((subtotalINR * cp.discountValue) / 100);
        discountINR = cp.maxDiscountINR ? Math.min(rawDiscount, cp.maxDiscountINR) : rawDiscount;
      } else {
        // Flat FIXED discount
        discountINR = Math.min(cp.discountValue, subtotalINR);
      }

      return {
        valid: true,
        code: cleanCode,
        discountINR,
        discountType: cp.discountType || 'PERCENTAGE',
        discountValue: cp.discountValue,
        description: cp.description || `${cp.discountValue}${cp.discountType === 'PERCENTAGE' ? '%' : ' INR'} off`
      };
    } catch (err: any) {
      console.error('Database coupon check error:', err);
      return {
        valid: false,
        code: cleanCode,
        discountINR: 0,
        reason: 'Error validating coupon with database.'
      };
    }
  }

  /**
   * Authoritative Server-Side Amount Calculation Engine
   * Calculates subtotal, discounts, taxes, and final payable amount.
   */
  public static async calculateAuthoritativePrice(
    input: PricingCalculationInput
  ): Promise<PriceBreakdown> {
    const { booking, couponCode } = input;

    // Calculate nights count from trusted check-in / check-out dates
    let nightsCount = 1;
    if (booking.checkIn && booking.checkOut) {
      try {
        const start = new Date(booking.checkIn).getTime();
        const end = new Date(booking.checkOut).getTime();
        const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
        if (diffDays > 0) nightsCount = diffDays;
      } catch {
        nightsCount = 1;
      }
    }

    const roomsCount = Math.max(1, booking.roomsCount || 1);

    // Calculate subtotal from trusted database record
    let subtotalINR = Math.max(0, Number(booking.totalAmountINR));
    if (subtotalINR === 0) {
      // Fallback base rate calculation
      subtotalINR = 3500 * nightsCount * roomsCount;
    }

    const ratePerNightPerRoomINR = Math.round(subtotalINR / (nightsCount * roomsCount));

    // Validate coupon server-side
    let couponDiscountINR = 0;
    let couponDetails: PriceBreakdown['couponDetails'] = null;
    let couponCodeApplied: string | null = null;

    if (couponCode && couponCode.trim()) {
      const validation = await this.validateCoupon(
        couponCode,
        subtotalINR,
        booking.bookingType || booking.itemType || 'HOTEL'
      );
      if (validation.valid && validation.discountINR > 0) {
        couponDiscountINR = validation.discountINR;
        couponCodeApplied = validation.code;
        couponDetails = {
          code: validation.code,
          description: validation.description || '',
          discountType: validation.discountType || 'PERCENTAGE',
          discountValue: validation.discountValue || 0
        };
      }
    }

    const discountedBaseINR = Math.max(0, subtotalINR - couponDiscountINR);

    // GST calculation: 12% standard GST on hospitality stays, or 5% on economy flights
    const taxRatePercent = 12;
    const taxAmountINR = Math.round((discountedBaseINR * taxRatePercent) / 100);

    const finalAmountINR = Math.max(1, discountedBaseINR + taxAmountINR);
    const finalAmountPaise = finalAmountINR * 100;

    return {
      subtotalINR,
      nightsCount,
      roomsCount,
      ratePerNightPerRoomINR,
      couponDiscountINR,
      couponCodeApplied,
      couponDetails,
      taxRatePercent,
      taxAmountINR,
      finalAmountINR,
      finalAmountPaise,
      currency: 'INR'
    };
  }
}
