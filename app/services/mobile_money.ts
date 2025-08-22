import Env from '#start/env'

export default class MobileMoney {
  static async sendMpesaPayment (phone: string, amountKES: number, metadata = {}) {
    if (Env.get('MOBILE_MONEY_PROVIDER') === 'mock') {
      // mock — return a deterministic provider id
      return { success: true, providerTxId: `mock-mpesa-${Date.now()}`, raw: { phone, amountKES, metadata } }
    }

    // Real implementation required for production:
    // - request OAuth token from Safaricom Daraja
    // - call Lipa na M-Pesa API (C2B or B2C depending on flow)
    // - handle async callback endpoints to handle success/fail
    throw new Error('MPESA integration not implemented. Replace MobileMoney.sendMpesaPayment with provider code.')
  }
}