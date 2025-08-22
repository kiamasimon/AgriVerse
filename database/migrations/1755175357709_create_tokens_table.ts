import { BaseSchema } from '@adonisjs/lucid/schema'

export default class Tokens extends BaseSchema {
  protected tableName = 'bct_tokens'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('verification_id').unsigned().references('id').inTable('verifications').onDelete('SET NULL')
      table.integer('farmer_id').unsigned().references('id').inTable('farmers').onDelete('SET NULL')
      table.string('token_id').notNullable() // Hedera tokenId
      table.bigInteger('minted_amount_base_units').notNullable()
      table.integer('decimals').notNullable().defaultTo(6)
      table.string('symbol').nullable()
      table.timestamps(true)
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}