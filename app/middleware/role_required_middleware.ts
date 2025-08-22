// app/middleware/role_required_middleware.ts
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class RoleRequiredMiddleware {
  async handle (ctx: HttpContext, next: NextFn, roles?: string[]) {
    await ctx.auth.authenticate()
    //use('web')

    const user = ctx.auth.user!

    if (!user) {
      return ctx.response.forbidden('You are not allowed here')
    }

    
    if (!roles || roles.length === 0 || roles.includes(user.role)) {
      await next()
      return
    }

    return ctx.response.forbidden('You are not allowed here')
  }
}
