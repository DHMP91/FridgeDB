import {
  mysqlTable,
  varchar,
  boolean,
  int,
} from "drizzle-orm/mysql-core";

export const GroceryItems = mysqlTable("grocery_items", {
  id: int("id").primaryKey().autoincrement(),
  description: varchar("description", { length: 255 }).notNull().unique(),
  done: boolean("done").notNull().default(true),
  order: int("order").notNull(),
});

export type GroceryItem = typeof GroceryItems.$inferSelect;