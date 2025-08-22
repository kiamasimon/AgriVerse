import { BaseSchema } from '@adonisjs/lucid/schema'

export default class Verifications extends BaseSchema {
  protected tableName = 'verifications'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('biomass_event_id').unsigned().references('id').inTable('biomass_events').onDelete('CASCADE')
      table.integer('verifier_id').unsigned().nullable() // user id for verifier
      table.decimal('verified_biochar_kg', 10, 2).notNullable()
      table.decimal('tco2e', 14, 8).notNullable()
      table.string('verifier_signature').nullable()
      table.string('hcs_consensus_ts').nullable()
      table.text('notes').nullable()
      table.timestamps(true)
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}