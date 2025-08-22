// database/seeders/01_admin_seeder.ts
import User from '#models/user'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  public async run () {
    await User.updateOrCreate(
      { email: 'admin@example.com' },
      { email: 'admin@example.com', password: 'Admin@123', role: 'admin' }
    )
  }
}
