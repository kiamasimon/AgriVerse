import type { HttpContext } from '@adonisjs/core/http'
export default class FarmerDashboardController {
  async index ({ view }: HttpContext) {
    return view.render('pages/dashboards/farmer')
  }
}
