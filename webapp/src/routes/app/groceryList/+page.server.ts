import type { Actions } from './$types';
import { GroceryItemModel } from '$lib/server/model/groceryitems.js'
import { fail } from '@sveltejs/kit';
import type { GroceryItem } from '$lib/server/db/groceryitems.schema';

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
				const errMsg = error instanceof Error ? error.message : String(error)
				return fail(422, {
					description: errMsg ,
					error: "Error creating new item",
				});
			}	
	},
	updateOrder: async (event) => {
			const formData = await event.request.formData();
			if(formData === null || formData === undefined) { 
				return fail(422, {
					description: "Form data is null or undefined",
					error: "No form data"
				})
			};
			if( formData.get('id') === null || formData.get('order') === null ) { 
				return fail(422, {
					description: "One of the following required field is missing: id, order",
					error: "Missing required field",
				})
			};
			try {
				await GroceryItemModel.update( 
					Number(formData.get('id')!),
					{ order: Number(formData.get('order')!) }
				);
			} catch ( error ) {
				const errMsg = error instanceof Error ? error.message : String(error)
				return fail(422, {
					description: errMsg ,
					error: "Error updating item order",
				});
			}	
	},
	updateDescription: async (event) => {
			const formData = await event.request.formData();
			if(formData === null || formData === undefined) { 
				return fail(422, {
					description: "Form data is null or undefined",
					error: "No form data"
				})
			};
			if( formData.get('id') === null || formData.get('description') === null ) { 
				return fail(422, {
					description: "One of the following required field is missing: id, description",
					error: "Missing required field",
				})
			};
			try {
				await GroceryItemModel.update( 
					Number(formData.get('id')!),
					{ description: (formData.get('description')!).toString() }
				);
			} catch ( error ) {
				const errMsg = error instanceof Error ? error.message : String(error)
				return fail(422, {
					description: errMsg ,
					error: "Error updating item updateDescription",
				});
			}	
	},
	setDone: async (event) => {
			const formData = await event.request.formData();
			if(formData === null || formData === undefined) { 
				return fail(422, {
					description: "Form data is null or undefined",
					error: "No form data"
				})
			};
			if( formData.get('id') === null || formData.get('done') === null ) { 
				return fail(422, {
					description: "One of the following required field is missing: id, done",
					error: "Missing required field",
				})
			};
			try {
				await GroceryItemModel.update( 
					Number(formData.get('id')!),
					{ done: formData.get('done') === "true"}
				);
			} catch ( error ) {
				const errMsg = error instanceof Error ? error.message : String(error)
				return fail(422, {
					description: errMsg ,
					error: "Error setting item to done status",
				});
			}	
	},
	delete: async (event) => {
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
