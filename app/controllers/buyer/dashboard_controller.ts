// app/controllers/buyer/dashboard_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
export default class BuyerDashboardController {
  async index ({ auth, view }: HttpContext) {
    // Example: eager-load buyer + company
    await auth.user?.load('buyer', (q) => q.preload('company'))
    return view.render('dashboards/buyer', { me: auth.user })
  }
}
