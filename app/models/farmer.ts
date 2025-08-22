// app/models/farmer.ts
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import User from './user.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Farmer extends BaseModel {
  @column({ isPrimary: true }) declare id: number
  @column() declare userId: number
  @column() declare farmName?: string
  @column() declare location?: string

  @belongsTo(() => User) declare user: BelongsTo<typeof User>
}
