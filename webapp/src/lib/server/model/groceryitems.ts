import { db } from '$lib/server/db/index.js';
import { GroceryItems } from "$lib/server/db/schema.js"
import type { GroceryItem } from '$lib/server/db/groceryitems.schema.js'
import { eq } from "drizzle-orm";

export class GroceryItemModel {
    constructor() {
    }

    static async createItem (newItem: GroceryItem) {
        newItem.description = newItem.description.trim();
        return db.insert(GroceryItems).values(newItem);
    }

    static async update (id: number, data: { order?: number, done?: boolean, description?: string}) {
        return await db
        .update(GroceryItems)
        .set(data)
        .where(eq(GroceryItems.id, id));
    }


    static async getActiveGroceryItems(): Promise<GroceryItem[]> {
        return await db.select().from(GroceryItems).where(
            eq(GroceryItems.done, false),
        ).orderBy(GroceryItems.order)
    }

    static async getCompletedGroceryItems(): Promise<GroceryItem[]> {
        return await db.select().from(GroceryItems).where(
            eq(GroceryItems.done, true),
        ).orderBy(GroceryItems.order)
    }

    static async delete (id: number) {
        return await db
        .delete(GroceryItems)
        .where(eq(GroceryItems.id, id));
    }
}