<script lang="ts">
	import { send, receive } from './transition.js';
	let { todos, toggleDone, remove, moveUp, moveDown, updateDescription } = $props();
	import { ArrowUpOutline, ArrowDownOutline, TrashBinOutline } from "flowbite-svelte-icons"; // Icons

	let editingDescriptionId = $state(0);
	let inputElement: HTMLInputElement | undefined = $state(undefined);

	$effect(() => {
		inputElement?.focus()
	});
</script>

<ul class="todos">
	{#each todos as todo (todo.id)}
		<li
			class=""
			class:done={todo.done}
			in:receive={{ key: todo.id }}
			out:send={{ key: todo.id }}
		>
			<label class="flex gap-4 p-4 max-w-200">
                <input class="mx-2 shrink-0" type="checkbox" onclick={()=> { toggleDone(todo) }} checked={todo.done}/>
				{#if editingDescriptionId === todo.id}
					<input 
						bind:this={inputElement}
						class="min-w-0 flex-1" 
						value="{todo.description}" 
						onblur={(e) => {updateDescription(todo, e.currentTarget.value); editingDescriptionId=0}}
						onkeydown={(e) => {
							if (e.key === 'Enter') e.currentTarget.blur();
							if (e.key === 'Escape') editingDescriptionId = 0;
						}}
					/>
				{:else}
					<button class="min-w-0 flex-1 wrap-break-word text-left" onclick={() => editingDescriptionId = todo.id}>{todo.description}</button>
				{/if}
				<!-- <span> {todo.order} </span> -->
				 {#if todo.done}
					<button class="p-1" onclick={() => remove(todo)} aria-label="Remove"><TrashBinOutline class="shrink-0 h-6 w-6" /></button>
				{:else}
					<button class="p-1" onclick={() => moveUp(todo)} aria-label="Remove"><ArrowUpOutline class="shrink-0 h-6 w-6" /></button>
					<button class="p-1" onclick={() => moveDown(todo)} aria-label="Remove"><ArrowDownOutline class="shrink-0 h-6 w-6" /></button>
				{/if}
			</label>
		</li>
	{/each}
</ul>

<style>
	label {
		width: 100%;
		height: 100%;
		display: flex;
	}

	span {
		flex: 1;
	}
</style>
