import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Farmer from '#models/farmer'

export default class Token extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare verificationId: number | null

  @column()
  declare farmerId: number | null

  @column()
  declare tokenId: string   // Hedera Token ID

  @column()
  declare mintedAmountBaseUnits: bigint

  @column()
  declare decimals: number

  @column()
  declare symbol: string | null

  // Optional relation: link back to farmer
  @belongsTo(() => Farmer)
  declare farmer: BelongsTo<typeof Farmer>
}
