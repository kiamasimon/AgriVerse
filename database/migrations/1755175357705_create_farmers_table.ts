import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'farmers'
  async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .references('users.id')
        .onDelete('CASCADE')
        .notNullable()
      table.string('farm_name').nullable()
      table.string('location').nullable()
      table.timestamps(true)
    })
  }
  async down () {
    this.schema.dropTable(this.tableName)
  }
}
