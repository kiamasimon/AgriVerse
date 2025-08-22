import { BaseSchema } from '@adonisjs/lucid/schema'

export default class Payments extends BaseSchema {
  protected tableName = 'payments'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('bct_token_id').unsigned().references('id').inTable('bct_tokens').onDelete('SET NULL')
      table.string('to_phone').notNullable()
      table.decimal('amount_kes', 14, 2).notNullable()
      table.string('provider_tx_id').nullable()
      table.string('status').notNullable().defaultTo('pending')
      table.json('meta').nullable()
      table.timestamps(true)
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}