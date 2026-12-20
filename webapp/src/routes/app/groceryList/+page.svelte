<script lang="ts">
	import TodoList from './TodoList.svelte';
  import { Input } from "flowbite-svelte"; // Generic
  type toBuyType = { 
  id?: number;
  done: boolean;
  description: string;
  order: number;
}; 

	const todos: toBuyType[] = $state([
		{ id: 1, done: false, description: 'write some docs', order: 3000 },
		{ id: 2, done: false, description: 'start writing blog post', order: 2000 },
		{ id: 3, done: true, description: 'buy some milk', order: 1000 },
		{ id: 4, done: false, description: 'mow the lawn', order: 4000 },
		{ id: 5, done: false, description: 'feed the turtle', order: 5000 },
		{ id: 6, done: false, description: 'fix some bugs', order: 6000 },
    { id: 7, done: false, description: ' 2 mow the lawn ', order: 4500 },
		{ id: 8, done: false, description: ' 2feed the turtle ', order: 7000 },
		{ id: 9, done: false, description: ' 2 fix some bugs ', order: 1000 }
	]);
  const orderDistance = 1000

  const orderedToBuy = $derived(todos.filter((t) => !t.done).sort((a, b) => a.order - b.order));
  const orderedDone = $derived(todos.filter((t) => t.done).sort((a, b) => a.order - b.order));
  
  const { maxOrder, maxOrderDone } = $derived.by(() => {
    const tobuys = todos.filter((t) => !t.done);
    const dones = todos.filter((t) => t.done);

    return {
      maxOrder: tobuys.reduce((max, todo) => Math.max(max, todo.order), 0),
      maxOrderDone: dones.reduce((max, todo) => Math.max(max, todo.order), 0)
    };
  });

	let uid = todos.length + 1;

	function remove(todo: toBuyType) {
		const index = todos.indexOf(todo);
		todos.splice(index, 1);
	}

  function update(todo: toBuyType) {
    const newOrder = !todo.done ? maxOrderDone + orderDistance: maxOrder + orderDistance
    const newDone = !todo.done
    todo.done = newDone
    todo.order = newOrder
  }

  function moveUp(todo: toBuyType){
    const itemIndex = orderedToBuy.indexOf(todo)
    if(itemIndex === 0) return;
    const oneUpOrder = orderedToBuy[itemIndex - 1].order

    let twoUpOrder = 0;
    if ((itemIndex - 1) !== 0){
      twoUpOrder = orderedToBuy[itemIndex - 2].order
    }

    const newOrder = (oneUpOrder + twoUpOrder) / 2
    todo.order = newOrder
  }

  function moveDown(todo: toBuyType){
    const itemIndex = orderedToBuy.indexOf(todo)
    const lastIndex = orderedToBuy.length - 1
    console.log(itemIndex)
    console.log(lastIndex)
    if(itemIndex === lastIndex) return;

    const oneDownOrder = orderedToBuy[itemIndex + 1].order
    
    if ((itemIndex + 1) !== lastIndex){
      const twoDownOrder = orderedToBuy[itemIndex + 2].order
      const newOrder = (oneDownOrder + twoDownOrder) / 2
      todo.order = newOrder
    } else{
      todo.order = oneDownOrder + orderDistance;
    }


  }
</script>

<main class="flex-1 w-full">
  <div class="relative w-full h-full pb-50 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
    <div class="mx-auto w-full flex justify-center">
      <div class="max-w-100 mt-5 mb-5">
        <Input
            placeholder="Write here to add to buy list"
            onkeydown={(e) => {
              if (e.key !== 'Enter') return;
              todos.push({
                id: uid++,
                done: false,
                description: e.currentTarget.value,
                order: maxOrder + 1
              });
              e.currentTarget.value = '';
            }}
            />
          <div class="todo">
            <h2>To Buy</h2>
            <TodoList todos={orderedToBuy} {update} {remove} {moveUp} {moveDown} />
          </div>
          <div class="done">
            <h2>History</h2>
            <TodoList todos={orderedDone} {update} {remove} {moveUp} {moveDown}/>
          </div>
      </div>
    </div>
  </div>
</main>
