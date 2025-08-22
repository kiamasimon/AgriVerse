
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Farmer from "./farmer.js"

export default class BiomassEvent extends BaseModel {
  @column({ isPrimary: true }) declare id: number
  @column() declare farmerId: number
  @column() declare gpsLat: number | null
  @column() declare gpsLng: number | null
  @column() declare biomassType: string
  @column() declare biomassAmountKg: number
  @column() declare pyrolysisDate: string
  @column() declare estimatedBiocharKg: number
  @column() declare photos: any
  @column() declare verified: boolean
  @column() declare verificationId: number | null
  @column() declare hcsTopicId: string | null

  @belongsTo(() => Farmer) declare farmer: BelongsTo<typeof Farmer>
}