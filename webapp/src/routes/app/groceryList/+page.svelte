<script lang="ts">
	import TodoList from './TodoList.svelte';
  import { Input } from "flowbite-svelte"; // Generic
  import type { GroceryItem } from '$lib/server/db/groceryitems.schema.js'
	import { invalidateAll } from '$app/navigation';

  let { data } = $props();
  const orderDistance = 10_000
  const orderedToBuy = $derived(data.toBuyItems);
  const orderedDone = $derived(data.completedItems);
  
  const { maxOrder, maxOrderDone } = $derived.by(() => {
    return {
      maxOrder: orderedToBuy.reduce((max, todo) => Math.max(max, todo.order), 0),
      maxOrderDone: orderedDone.reduce((max, todo) => Math.max(max, todo.order), 0)
    };
  });

  let description = $state('');
  async function addItem(e: SubmitEvent) {
    e.preventDefault();
    
    const order = maxOrder + orderDistance
    console.log(description + order)

    const data = new FormData();
    data.append('description', description);
    data.append('order', order.toString());

    const response = await fetch('?/addItem', {
      method: 'POST',
      body: data
    });

    // Form actions return serialized ActionResult data
    const { deserialize } = await import('$app/forms');

    const result = deserialize(await response.text());
    console.log(result);
    invalidateAll();
  }

	async function remove(todo: GroceryItem) {
    const data = new FormData();
    data.append('id', todo.id.toString());
    const response = await fetch('?/delete', {
      method: 'POST',
      body: data
    });

    // Form actions return serialized ActionResult data
    const { deserialize } = await import('$app/forms');
    const result = deserialize(await response.text());
    console.log(result);
    invalidateAll();
	}

  async function toggleDone(todo: GroceryItem) {
    const newOrder = !todo.done ? maxOrderDone + orderDistance: maxOrder + orderDistance
    const newDone = !todo.done

    const data = new FormData();
    data.append('id', todo.id.toString());
    data.append('done', newDone.toString());
    const response = await fetch('?/setDone', {
      method: 'POST',
      body: data
    });
    const { deserialize } = await import('$app/forms');
    const result = deserialize(await response.text());
    console.log(result);
    await updateOrder(todo, newOrder)
  }

  async function updateOrder(todo: GroceryItem, newOrder: number){
    const data = new FormData();
    data.append('id', todo.id.toString());
    data.append('order', newOrder.toString());
    const response = await fetch('?/updateOrder', {
      method: 'POST',
      body: data
    });
    const { deserialize } = await import('$app/forms');
    const result = deserialize(await response.text());
    console.log(result);
    invalidateAll();
  }

  async function updateDescription(todo: GroceryItem, newDescription: string){
    const data = new FormData();
    data.append('id', todo.id.toString());
    data.append('description', newDescription);
    console.log(newDescription)
    const response = await fetch('?/updateDescription', {
      method: 'POST',
      body: data
    });
    const { deserialize } = await import('$app/forms');
    const result = deserialize(await response.text());
    console.log(result);
    invalidateAll();
  }

  async function moveUp(todo: GroceryItem){
    const itemIndex = orderedToBuy.indexOf(todo)
    if(itemIndex === 0) return;
    const oneUpOrder = orderedToBuy[itemIndex - 1].order

    let twoUpOrder = 0;
    if ((itemIndex - 1) !== 0){
      twoUpOrder = orderedToBuy[itemIndex - 2].order
    }

    const newOrder = (oneUpOrder + twoUpOrder) / 2
    await updateOrder(todo, newOrder)
  }

  function moveDown(todo: GroceryItem){
    const itemIndex = orderedToBuy.indexOf(todo)
    const lastIndex = orderedToBuy.length - 1
    console.log(itemIndex)
    console.log(lastIndex)
    if(itemIndex === lastIndex) return;

    const oneDownOrder = orderedToBuy[itemIndex + 1].order
    
    if ((itemIndex + 1) !== lastIndex){
      const twoDownOrder = orderedToBuy[itemIndex + 2].order
      const newOrder = (oneDownOrder + twoDownOrder) / 2
      updateOrder(todo, newOrder)
    } else{
      updateOrder(todo, oneDownOrder + orderDistance)
    }
  }
</script>

<main class="flex-1 w-full">
  <div class="relative w-full h-full pb-50 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
    <div class="mx-auto w-full flex justify-center">
      <div class="w-full max-w-200 mt-5 mb-5">
          <div class="todo">
            <h2>To Buy</h2>
            <TodoList todos={orderedToBuy} {toggleDone} {remove} {moveUp} {moveDown} {updateDescription}/>
            <form class="px-5" onsubmit={addItem}>
              <Input
                placeholder="Write here to add to buy list"
                bind:value={description}
              />
            </form>
          </div>
          <div class="done">
            <h2>History</h2>
            <TodoList todos={orderedDone} {toggleDone} {remove} {moveUp} {moveDown} {updateDescription}/>
          </div>
      </div>
    </div>
  </div>
</main>
