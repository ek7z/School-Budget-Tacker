export async function up(knex) {
  await knex.schema.createTable('budget_years', (table) => {
    table.increments('id').primary();
    table.string('school_name', 190).notNullable();
    table.string('school_year', 30).notNullable();
    table.decimal('avg_gain_per_capita', 14, 2).notNullable();
    table.integer('total_enrollment').unsigned().notNullable();
    table.integer('months_count').unsigned().notNullable();
    table.decimal('total_budget', 14, 2).notNullable();
    table.string('prepared_by_name', 190);
    table.string('recommending_approval_name', 190);
    table.string('approved_by_name', 190);
    table.text('notes');
    table.string('status', 30).notNullable().defaultTo('draft');
    table.integer('created_by_user_id').unsigned();
    table.timestamps(true, true);

    table.foreign('created_by_user_id').references('users.id').onDelete('SET NULL');
    table.unique(['school_name', 'school_year']);
  });

  await knex.schema.createTable('budget_categories', (table) => {
    table.increments('id').primary();
    table.integer('budget_year_id').unsigned().notNullable();
    table.string('name', 190).notNullable();
    table.decimal('percentage', 7, 4).notNullable();
    table.decimal('allocated_amount', 14, 2).notNullable();
    table.integer('sort_order').unsigned().notNullable().defaultTo(0);
    table.timestamps(true, true);

    table.foreign('budget_year_id').references('budget_years.id').onDelete('CASCADE');
    table.index(['budget_year_id', 'sort_order']);
  });

  await knex.schema.createTable('budget_items', (table) => {
    table.increments('id').primary();
    table.integer('budget_category_id').unsigned().notNullable();
    table.string('item_name', 255).notNullable();
    table.decimal('annual_amount', 14, 2).notNullable();
    table.text('notes');
    table.timestamps(true, true);

    table.foreign('budget_category_id').references('budget_categories.id').onDelete('CASCADE');
    table.index('budget_category_id');
  });

  await knex.schema.createTable('budget_item_months', (table) => {
    table.increments('id').primary();
    table.integer('budget_item_id').unsigned().notNullable();
    table.string('month_name', 20).notNullable();
    table.integer('month_order').unsigned().notNullable();
    table.decimal('amount', 14, 2).notNullable().defaultTo(0);
    table.timestamps(true, true);

    table.foreign('budget_item_id').references('budget_items.id').onDelete('CASCADE');
    table.unique(['budget_item_id', 'month_order']);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('budget_item_months');
  await knex.schema.dropTableIfExists('budget_items');
  await knex.schema.dropTableIfExists('budget_categories');
  await knex.schema.dropTableIfExists('budget_years');
}
