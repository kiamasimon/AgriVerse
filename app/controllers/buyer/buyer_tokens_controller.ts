import type { HttpContext } from '@adonisjs/core/http'
import Token from '#models/token'

export default class BuyerTokensController {
  /**
   * Show list of available carbon credits (tokens)
   */
  async index({ view }: HttpContext) {
    const tokens = await Token.query()
    return view.render('pages/buyer/tokens/index', { tokens })
  }

  /**
   * Show details of one token (carbon credit)
   */
  async show({ params, view }: HttpContext) {
    const token = await Token.findOrFail(params.id)
    return view.render('pages/buyer/tokens/detail', { token })
  }

  /**
   * Buy a token (credit)
   */
  async buy({ params, auth, response }: HttpContext) {
    const buyer = auth.user!
    const token = await Token.findOrFail(params.id)

    // TODO: Integrate Hedera transfer & payment gateway
    // For now, we just "assign" this token to the buyer

    // Example: record ownership in a pivot table buyer_tokens
    // or add buyer_id directly in tokens table if you extend schema
    // (e.g., table.integer('buyer_id').nullable())

    // Simulated ownership transfer
    token.symbol = `${token.symbol}-SOLD-${buyer.id}`
    await token.save()

    return response.redirect().toRoute('buyer.tokens.index')
  }
}
