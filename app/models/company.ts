import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import Buyer from './buyer.js'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class Company extends BaseModel {
  @column({ isPrimary: true }) declare id: number
  @column() declare name: string
  @column() declare email?: string
  @column() declare phone?: string

  @hasMany(() => Buyer) declare buyers: HasMany<typeof Buyer>
}
