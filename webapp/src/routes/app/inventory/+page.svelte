<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
  import { 
    Table,
    TableHead, 
    TableHeadCell, 
    TableBody, 
    TableBodyCell, 
    TableBodyRow
  } from "flowbite-svelte"; // Table Components
  import { Alert , Button, Dropdown, Input, Toggle } from "flowbite-svelte"; // Generic
  import { BarcodeOutline, ChevronDownOutline , PrinterSolid, BowlFoodOutline} from "flowbite-svelte-icons"; // Icons
  import { type BarcodeType, type ItemType } from "$lib/types/item";
  import BarcodeModal from '$lib/ui/component/BarcodeModal.svelte';
  import DeleteItemModal from '$lib/ui/component/DeleteItemModal.svelte';
  import NewItemModal from '$lib/ui/component/NewItemModal.svelte';
  import SelectedRowDetail from '$lib/ui/component/SelectedRowDetail.svelte';
	import EditItemModal from '$lib/ui/component/EditItemModal.svelte';
	import type { PrintJob } from '$lib/server/printer/abstract-printer.js';

  // Load data
  let { data } = $props();
  onMount(() => {
        // Refresh server $props data every 1s
        const interval = setInterval(() => {
            invalidateAll();
        }, 1000);
        return () => clearInterval(interval);
  });
  
  let items: ItemType[] = $state([])
  $effect(() => { items = data.items })
  const existingPrefix: string[] = $derived(
      [...new Set(items.flatMap((item) => item.barcodePrefix ? [item.barcodePrefix] : []))]
  )

  // Order
  let orderBy = $derived(page.url.searchParams.get('orderBy'))
  function sortBy(orderBy: string) {
    const url = new URL(window.location.href);
    url.searchParams.set('orderBy', orderBy);
    // eslint-disable-next-line svelte/no-navigation-without-resolve
    goto(url);
  }

  // Table
  let searchTerm = $state("");
  let filteredItems = $derived.by(() => items.filter((item) => !searchTerm || item.name.replaceAll(' ', '').toLowerCase().includes(searchTerm.toLowerCase())));
  let openRow = $state();
  let selectedId: number | undefined = $state();
  const selectedItem = $derived(items.find((item) => item.id === selectedId));
  $effect(() => { 
    const _ = searchTerm;
    openRow = undefined; 
    selectedId = undefined 
  })

  // PrintJobs
  let printJobs: PrintJob[] = $state([]);
  $effect(() => {
    printJobs = data.printerInfo.printJobs ;
  })

  // Modal: Barcodes
  let showBarcodeDetailModal = $state(false);
  const toggleRow = (i: number) => {
    openRow = openRow === i ? null : i;
    if( openRow === null ){
      selectedId = undefined
    }
  }
  async function getBarcodes (id: number): Promise<BarcodeType[]> {
    const res = await fetch(`/api/item/${id}/barcodes`, {
			method: 'GET'
    });
    return await res.json()
	}

  // Modal: New/Edit Item Form
  let openAddItemModal = $state(false);
  let openEditItemModal = $state(false);

  // Modal: Confirm delete
  let deleteMessage: string | undefined = $state('');
  let deleteErrorMessage: string | undefined = $state('');
  let openDeleteModal = $state(false);
  const setDeleteResult = (value: {deleteMessage: string | undefined , deleteErrorMessage: string | undefined}) => { 
      deleteMessage = value.deleteMessage
      deleteErrorMessage = value.deleteErrorMessage
      openRow = undefined
      openDeleteModal = false
      selectedId = undefined
      invalidateAll()
      setTimeout(() => {
          deleteErrorMessage = ""
          deleteMessage = ""
      }, 8000);
  }
</script>

<main class="flex-1 w-full">
  <header class="relative h-12 flex items-center bg-white px-4">
    <h1 class="text-lg font-semibold text-gray-500">
      Inventory
    </h1>

    <!-- Alert stays in normal flow -->
    <div class="ml-6 flex-1">
      {#if deleteErrorMessage}
        <Alert color="red">
          <span class="font-medium">Error! {deleteErrorMessage}</span>
        </Alert>
      {:else if deleteMessage}
        <Alert color="green">
          <span class="font-medium">{deleteMessage}</span>
        </Alert>
      {/if}
    </div>

    <!-- Printer pinned top-right -->
    <div class="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-2">
      <div class="relative">
        <PrinterSolid class="h-6 w-6" />

        {#if printJobs.length > 0}
          <span class="absolute -top-2 -right-2 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold text-white bg-red-600 rounded-full">
            {printJobs.length}
          </span>
        {/if}
      </div>
    </div>
  </header>


  <!-- Filter and Sort -->
  <div class="max-w-100 mt-5 mb-5">
    <Button>
      Filter & Sort
      <ChevronDownOutline class="ms-2 h-6 w-6 text-white dark:text-white" />
    </Button>
    <Dropdown simple class="w-56 space-y-1 p-3">
      <li>
        <Toggle 
          class="rounded-sm p-2 hover:bg-gray-100 dark:hover:bg-gray-600" 
          checked={ orderBy === 'desc' }
          onchange={() => sortBy( orderBy === 'asc' ||orderBy === null ? 'desc':'asc') }
        > Sort by Newest </Toggle>
      </li>
      <li>
        <Toggle class="rounded-sm p-2 hover:bg-gray-100 dark:hover:bg-gray-600" disabled>Meals Only (Coming soon)</Toggle>
      </li>
    </Dropdown>
  </div>

  <!-- Search Bar -->
  <div class="max-w-100 mt-5 mb-5">
      <Input placeholder="Search by name" bind:value={searchTerm}/>
  </div>


  <!-- Inventory Table-->
  <div class="relative w-full max-h-3/5 overflow-y-auto">
    <Table hoverable>
      <TableHead>
        <TableHeadCell>Name</TableHeadCell>
        <TableHeadCell>Qty</TableHeadCell>
      </TableHead>
        <TableBody>
          {#each filteredItems as item, i (item.id)}
            <TableBodyRow onclick={() => { toggleRow(i); selectedId = item.id; }} class={openRow === i ? "bg-gray-50 dark:bg-gray-50 border-gray-50 border-b" : "dark:bg-gray-50 border-gray-200 border-b"}>
              <TableBodyCell>
                <div class="flex gap-4">
                  {item.name}
                  {#if item.barcodeControlled }<BarcodeOutline class="shrink-0 h-6 w-6" /> {/if}
                  {#if item.category === "meal"} <BowlFoodOutline class="shrink-0 h-6 w-6" /> {/if}
                </div>
              </TableBodyCell>
              <TableBodyCell>{openRow !== i || item.barcodeControlled ? item.quantity : ""}</TableBodyCell>
            </TableBodyRow>
            <SelectedRowDetail 
              openRow = { openRow === i }
              {selectedItem}
              setShowBarcodeDetailModal = {(value: boolean) => { showBarcodeDetailModal = value} } 
              setOpenDeleteModal = {(value: boolean) => openDeleteModal = value}
              setOpenEditModal = {(value: boolean) => openEditItemModal = value}
            />
          {/each}
        </TableBody>
    </Table>
  </div>

  <!-- Dialog/Modals -->
  <Button class="absolute inset-e-6 bottom-20" onclick={ () => { openAddItemModal = true; }}> + </Button>
  <NewItemModal
    {openAddItemModal} 
    {existingPrefix} 
    setOpenModal = {(value: boolean) => { openAddItemModal = value}}
  />

  {#if selectedItem }
    <EditItemModal
      openModal = {openEditItemModal}
      {existingPrefix} 
      setOpenModal = {(value: boolean) => { openEditItemModal = value}}
      editItem = {selectedItem}
    />
  {/if}

  {#if selectedItem && selectedItem.barcodeControlled }
    <BarcodeModal
      {selectedItem}
      {getBarcodes}
      openModal = {showBarcodeDetailModal}
      setOpenModal = { (value: boolean) => { showBarcodeDetailModal = value}}
    />
  {/if}

  {#if selectedItem }
    <DeleteItemModal 
      {selectedItem} 
      openModal = {openDeleteModal}
      {setDeleteResult}
    />
  {/if}
</main>