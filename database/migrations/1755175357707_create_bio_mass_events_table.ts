import { BaseSchema } from '@adonisjs/lucid/schema'

export default class BiomassEvents extends BaseSchema {
  protected tableName = 'biomass_events'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('farmer_id').unsigned().references('id').inTable('farmers').onDelete('CASCADE')
      table.decimal('gps_lat', 10, 7).nullable()
      table.decimal('gps_lng', 10, 7).nullable()
      table.string('biomass_type').notNullable()
      table.decimal('biomass_amount_kg', 10, 2).notNullable()
      table.date('pyrolysis_date').notNullable()
      table.decimal('estimated_biochar_kg', 10, 2).notNullable()
      table.json('photos').nullable() // array of file paths
      table.boolean('verified').defaultTo(false)
      table.integer('verification_id').nullable()
      table.string('hcs_topic_id').nullable()
      table.timestamps(true)
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}