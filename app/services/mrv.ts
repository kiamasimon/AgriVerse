import Env from '#start/env'
import crypto from 'crypto'

export default class MRVService {
  static kgCo2PerKgBiochar(): number {
    // default from env (kg CO2e per kg biochar)
    return Number(Env.get('BIOCHAR_KGCO2_PER_KG', '1'))
  }

  // Very simple satellite stub (replace with real model)
  static async satelliteCheck(gpsLat: number | null, gpsLng: number | null) {
    // Real implementation: call satellite API, return confidence 0..1
    return { confidence: 0.85, notes: 'satellite stub: OK' }
  }

  static computeTco2e(estimatedBiocharKg: number) {
    const kgCO2 = estimatedBiocharKg * MRVService.kgCo2PerKgBiochar()
    const tCO2e = kgCO2 / 1000.0
    return tCO2e
  }

  static async verifyBiomassEvent(event, verifierUserId: number, notes = '') {
    // Basic checks
    if (!event) throw new Error('event missing')
    if (event.estimatedBiocharKg <= 0) throw new Error('estimated biochar must be positive')

    const satellite = await MRVService.satelliteCheck(event.gpsLat, event.gpsLng)
    const tco2e = MRVService.computeTco2e(Number(event.estimatedBiocharKg))

    // scoring rules - you will refine these
    const pass = (satellite.confidence >= 0.5) && (event.photos && event.photos.length >= 1)

    // create signature (HMAC) with server secret to prove the verifier created this verification
    const signingKey = Env.get('MRV_SIGNING_KEY', 'dev-secret')
    const mac = crypto.createHmac('sha256', signingKey)
    mac.update(JSON.stringify({ eventId: event.id, verifiedAt: new Date().toISOString(), verifierUserId, tco2e }))
    const signature = mac.digest('hex')

    return {
      pass,
      tco2e,
      satellite,
      verifier_signature: signature,
      notes,
    }
  }
}