// app/controllers/admin/dashboard_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
export default class AdminDashboardController {
  async index ({ view }: HttpContext) {
    return view.render('dashboards/admin')
  }
}
