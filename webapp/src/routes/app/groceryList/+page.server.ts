import logger from '$lib/logging';
import type { Actions } from './$types';
import { GroceryItemModel } from '$lib/server/model/groceryitems.js'
import { fail } from '@sveltejs/kit';
import type { GroceryItem } from '$lib/server/db/groceryitems.schema';
import { DrizzleQueryError } from 'drizzle-orm';

export async function load() {
	const toBuyItems = await GroceryItemModel.getActiveGroceryItems();
	const completedItems = await GroceryItemModel.getCompletedGroceryItems();
	return {
		toBuyItems,
		completedItems
	};
}


export const actions: Actions = {
	addItem: async (event) => {
			const formData = await event.request.formData();
			if(formData === null || formData === undefined) { 
				return fail(422, {
					description: "Form data is null or undefined",
					error: "No form data"
				})
			};
			if( formData.get('description') === null || formData.get('order') === null ) { 
				return fail(422, {
					description: "One of the following required field is missing: description, order",
					error: "Missing required field",
				})
			};
			try {
				const newItem: GroceryItem = {
					id: 0,
					description: formData.get('description')!.toString(),
					order: Number(formData.get('order')!),
					done: false,
				}
				await GroceryItemModel.createItem(newItem);
			} catch ( error ) {
				if(error instanceof DrizzleQueryError){
					const cause = error.cause;
					if (
						cause &&
						'code' in cause &&
						cause.code === 'ER_DUP_ENTRY'
					) {
						return fail(409, {
							description: `Item is already in your grocery list. (Psst check your history section too)`,
							error: 'Error creating item'
						});
					}
				}

				logger.error(error)
				const errMsg = error instanceof Error ? error.message : String(error)
				return fail(422, {
					description: errMsg,
					error: "Error creating item",
				});	
			}	
	},
	updateItem: async (event) => {
			const formData = await event.request.formData();
			if(formData === null || formData === undefined) { 
				return fail(422, {
					description: "Form data is null or undefined",
					error: "No form data"
				})
			};
			if( formData.get('id') === null) { 
				return fail(422, {
					description: "Missing item id",
					error: "Missing id",
				})
			};

			if (formData.get('order') === null && formData.get('description') === null && formData.get('done') === null){
				return fail(422, {
					description: "Atleast One of the following field is needed: order, description, done",
					error: "Missing atleast one field",
				})
			}
			try {
				await GroceryItemModel.update( 
					Number(formData.get('id')!),
					{ 
						order: formData.get('order') ? Number(formData.get('order')) : undefined,
						description: formData.get('description') ? formData.get('description')!.toString() : undefined,
						done: formData.get('done') ? formData.get('done') === "true" : undefined
					}
				);
			} catch ( error ) {
				const errMsg = error instanceof Error ? error.message : String(error)
				return fail(422, {
					description: errMsg ,
					error: "Error updating item",
				});
			}	
	},
	deleteItem: async (event) => {
			const formData = await event.request.formData();
			if(formData === null || formData === undefined) { 
				return fail(422, {
					description: "Form data is null or undefined",
					error: "No form data"
				})
			};
			if( formData.get('id') === null) { 
				return fail(422, {
					description: "One of the following required field is missing: id",
					error: "Missing required field",
				})
			};
			try {
				await GroceryItemModel.delete( 
					Number(formData.get('id')!),
				);
			} catch ( error ) {
				const errMsg = error instanceof Error ? error.message : String(error)
				return fail(422, {
					description: errMsg ,
					error: "Error deleting item",
				});
			}	
	}
};
