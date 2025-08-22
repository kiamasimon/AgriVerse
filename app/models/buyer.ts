// app/models/buyer.ts
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import User from './user.js'
import Company from './company.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Buyer extends BaseModel {
  @column({ isPrimary: true }) declare id: number
  @column() declare userId: number
  @column() declare companyId: number
  @column() declare jobTitle?: string

  @belongsTo(() => User) declare user: BelongsTo<typeof User>
  @belongsTo(() => Company) declare company: BelongsTo<typeof Company>
}
