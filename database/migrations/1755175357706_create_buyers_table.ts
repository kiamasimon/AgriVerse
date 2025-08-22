import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'buyers'
  async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('user_id')
        .unsigned()
        .references('users.id')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('company_id')
        .unsigned()
        .references('companies.id')
        .onDelete('CASCADE')
        .notNullable()
      table.string('job_title').nullable()
      table.timestamps(true)
    })
  }
  async down () {
    this.schema.dropTable(this.tableName)
  }
}
