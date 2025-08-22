// app/controllers/post_register_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import Company from '#models/company'
import Buyer from '#models/buyer'
import Farmer from '#models/farmer'

export default class PostRegisterController {
  async show ({ auth, view, response }: HttpContext) {
    const user = auth.user!
    if (user.role === 'farmer') return view.render('setup/farmer')
    if (user.role === 'buyer') return view.render('setup/buyer')
    return response.redirect('/')
  }

  async farmer ({ auth, request, response }: HttpContext) {
    const { farm_name, location } = request.only(['farm_name', 'location'])
    const user = auth.user!
    await Farmer.create({ userId: user.id, farmName: farm_name, location })
    return response.redirect('/farmer/dashboard')
  }

  async buyer ({ auth, request, response }: HttpContext) {
    const { company_name, job_title } = request.only(['company_name', 'job_title'])
    const user = auth.user!

    const company = await Company.firstOrCreate({ name: company_name }, { name: company_name })
    await Buyer.create({ userId: user.id, companyId: company.id, jobTitle: job_title })
    return response.redirect().toRoute('buyer.dashboard')
  }
}
