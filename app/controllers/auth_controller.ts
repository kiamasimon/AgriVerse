// app/controllers/auth_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class AuthController {
  async showLogin({ view }: HttpContext) {
    return view.render('pages/auth/login')
  }

  async login({ request, auth, response, session }: HttpContext) {
    const { email, password } = request.only(['email', 'password'])

    try {
      const user = await User.verifyCredentials(email, password)
      await auth.use('web').login(user)

      // Redirect by role
      if (user.role === 'admin') return response.redirect().toRoute('admin.dashboard')
      if (user.role === 'buyer') return response.redirect().toRoute('buyer.dashboard')
      if (user.role === 'farmer') return response.redirect().toRoute('farmer.dashboard')
    } catch {
      session.flash('error', 'Invalid credentials')
      return response.redirect().back()
    }
  }

  async showRegister({ view }: HttpContext) {
    return view.render('pages/auth/register')
  }

  async register({ request, auth, response }: HttpContext) {
    const payload = request.only(['email', 'password', 'role'])
    // Basic hard guard: allow only farmer/buyer self-signup; admin via seeder
    const role = payload.role === 'buyer' ? 'buyer' : 'farmer'
    const user = await User.create({ email: payload.email, password: payload.password, role })

    await auth.use('web').login(user)
    return response.redirect('/post-register')
  }

  async logout({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toRoute('auth.login')
  }
}
