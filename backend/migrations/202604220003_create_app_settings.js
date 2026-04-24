export async function up(knex) {
  await knex.schema.createTable('app_settings', (table) => {
    table.increments('id').primary();
    table.string('school_name', 190).notNullable();
    table.string('school_address', 255);
    table.string('division_name', 190);
    table.string('default_school_year', 30);
    table.decimal('default_avg_gain_per_capita', 14, 2).notNullable().defaultTo(15);
    table.integer('default_months_count').unsigned().notNullable().defaultTo(10);
    table.string('prepared_by_name', 190);
    table.string('recommending_approval_name', 190);
    table.string('approved_by_name', 190);
    table.timestamps(true, true);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('app_settings');
}
