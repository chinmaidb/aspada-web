<script lang="ts">
  interface AutocompleteOption {
    id: string
    title: string
    summary?: string
  }

  interface Props {
    label?: string
    options?: AutocompleteOption[]
    selected?: string[]
    placeholder?: string
    allowCreate?: boolean
    oncreate?: (query: string) => void
    onedit?: (id: string) => void
  }

  let {
    label = '',
    options = [],
    selected = $bindable([]),
    placeholder = 'Search or select...',
    allowCreate = false,
    oncreate = () => {},
    onedit,
  }: Props = $props()

  let isOpen = $state(false)
  let search = $state('')
  let activeIndex = $state(-1)
  let container = $state<HTMLDivElement | null>(null)
  let inputEl = $state<HTMLInputElement | null>(null)
  const listboxId = $props.id()

  const filteredOptions = $derived.by(() => {
    const q = search.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (opt) =>
        opt.title.toLowerCase().includes(q) ||
        (opt.summary ? opt.summary.toLowerCase().includes(q) : false)
    )
  })

  const selectedItems = $derived(
    selected
      .map((id) => options.find((o) => o.id === id))
      .filter((item): item is AutocompleteOption => Boolean(item))
  )

  function toggleOption(opt: AutocompleteOption) {
    if (selected.includes(opt.id)) {
      selected = selected.filter((s) => s !== opt.id)
    } else {
      selected = [...selected, opt.id]
    }
    search = ''
    activeIndex = -1
    inputEl?.focus()
  }

  function remove(id: string) {
    selected = selected.filter((s) => s !== id)
  }

  function clearAll() {
    selected = []
    search = ''
    activeIndex = -1
  }

  function handleCreate() {
    const query = search.trim()
    oncreate(query)
    search = ''
    isOpen = false
    activeIndex = -1
  }

  function handleOutsideClick(e: MouseEvent) {
    if (container && e.target instanceof Node && !container.contains(e.target)) {
      isOpen = false
      activeIndex = -1
    }
  }

  function handleInputKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      isOpen = false
      activeIndex = -1
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      isOpen = true
      if (filteredOptions.length > 0) {
        activeIndex = (activeIndex + 1) % filteredOptions.length
      }
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      isOpen = true
      if (filteredOptions.length > 0) {
        activeIndex = activeIndex <= 0 ? filteredOptions.length - 1 : activeIndex - 1
      }
      return
    }

    if (e.key === 'Enter' && isOpen) {
      if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
        e.preventDefault()
        toggleOption(filteredOptions[activeIndex])
      } else if (filteredOptions.length === 0 && allowCreate && search.trim()) {
        e.preventDefault()
        handleCreate()
      }
      return
    }

    if (e.key === 'Backspace' && search === '' && selected.length > 0) {
      selected = selected.slice(0, -1)
    }
  }
</script>

<svelte:window onclick={handleOutsideClick} />

<div class="block relative" bind:this={container}>
  {#if label}
    <div class="flex items-center justify-between gap-2 mb-1.5">
      <span class="text-sm font-bold text-slate-700">
        {label}
        {#if selectedItems.length > 0}
          <span
            class="ml-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-aspada-navy/10 text-aspada-navy"
          >
            {selectedItems.length}
          </span>
        {/if}
      </span>

      <div class="flex items-center gap-3">
        {#if selectedItems.length > 0}
          <button
            type="button"
            onclick={clearAll}
            class="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
          >
            Clear all
          </button>
        {/if}
        {#if allowCreate}
          <button
            type="button"
            onclick={() => oncreate('')}
            class="inline-flex items-center gap-1 text-xs font-bold text-aspada-steel hover:text-aspada-navy transition-colors cursor-pointer"
          >
            <span class="i-lucide-plus text-xs" aria-hidden="true"></span>
            Add new
          </button>
        {/if}
      </div>
    </div>
  {/if}

  <div
    class="bg-slate-50/70 border focus-within:bg-white focus-within:ring-4 focus-within:ring-aspada-gold/15 focus-within:border-aspada-gold/60 border-slate-200 rounded-2xl p-2.5 min-h-12 flex flex-wrap gap-2 items-center transition-all"
    onclick={() => {
      isOpen = true
      inputEl?.focus()
    }}
    role="presentation"
  >
    {#each selectedItems as item (item.id)}
      <span
        title={item.summary || item.title}
        class="bg-white text-aspada-navy text-xs font-semibold pl-2.5 pr-1.5 py-1 rounded-xl inline-flex items-center gap-1.5 border border-slate-200 shadow-xs max-w-full"
      >
        <span class="truncate max-w-48">{item.title}</span>
        {#if onedit}
          <button
            type="button"
            onclick={(e) => {
              e.stopPropagation()
              onedit(item.id)
            }}
            aria-label={`Edit ${item.title}`}
            title={`Edit ${item.title}`}
            class="text-slate-400 hover:text-aspada-navy hover:bg-slate-100 rounded-md w-5 h-5 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <span class="i-lucide-pencil text-[11px]" aria-hidden="true"></span>
          </button>
        {/if}
        <button
          type="button"
          onclick={(e) => {
            e.stopPropagation()
            remove(item.id)
          }}
          aria-label={`Remove ${item.title}`}
          title={`Remove ${item.title}`}
          class="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md w-5 h-5 inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <span class="i-lucide-x text-[12px]" aria-hidden="true"></span>
        </button>
      </span>
    {/each}

    <div class="flex items-center gap-1 flex-1 min-w-32">
      <input
        bind:this={inputEl}
        name="multiSelector"
        type="text"
        bind:value={search}
        {placeholder}
        aria-label={label || placeholder}
        aria-expanded={isOpen}
        aria-controls={listboxId}
        role="combobox"
        aria-autocomplete="list"
        class="!bg-transparent !border-none !outline-none !ring-0 !shadow-none !translate-y-0 !p-1 !text-sm !font-medium !text-aspada-navy placeholder:!text-slate-400 flex-1 min-w-0"
        onfocus={() => (isOpen = true)}
        oninput={() => {
          isOpen = true
          activeIndex = -1
        }}
        onkeydown={handleInputKeydown}
      />

      <button
        type="button"
        onclick={(e) => {
          e.stopPropagation()
          isOpen = !isOpen
          if (isOpen) inputEl?.focus()
        }}
        aria-label={isOpen ? `Close ${label || 'options'}` : `Open ${label || 'options'}`}
        class="p-1 rounded-lg text-slate-400 hover:text-aspada-navy hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
      >
        <span
          class="i-lucide-chevron-down text-sm block transition-transform {isOpen
            ? 'rotate-180'
            : ''}"
          aria-hidden="true"
        ></span>
      </button>
    </div>
  </div>

  {#if isOpen}
    <div
      id={listboxId}
      role="listbox"
      aria-label={label || 'Options'}
      class="absolute left-0 mt-2 w-full bg-white rounded-2xl shadow-xl border border-slate-200 z-50 max-h-64 overflow-auto overflow-x-hidden p-1.5 space-y-0.5"
    >
      {#if filteredOptions.length > 0}
        {#each filteredOptions as opt, idx (opt.id)}
          {@const isSelected = selected.includes(opt.id)}
          {@const isHighlighted = idx === activeIndex}
          <button
            role="option"
            aria-selected={isSelected}
            type="button"
            onclick={() => toggleOption(opt)}
            class="w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer {isSelected
              ? 'bg-aspada-gold/12 text-aspada-navy font-semibold'
              : isHighlighted
                ? 'bg-slate-100 text-aspada-navy'
                : 'text-aspada-navy hover:bg-slate-50'}"
          >
            <div class="min-w-0">
              <div class="truncate">{opt.title}</div>
              {#if opt.summary}
                <div class="text-xs text-slate-500 font-normal truncate">{opt.summary}</div>
              {/if}
            </div>
            <span
              class="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 text-xs {isSelected
                ? 'bg-aspada-navy border-aspada-navy text-white'
                : 'border-slate-300 text-transparent'}"
              aria-hidden="true"
            >
              ✓
            </span>
          </button>
        {/each}
      {:else}
        <div class="px-4 py-3 text-sm text-slate-500 text-center">
          {search.trim() ? `No matches for "${search.trim()}".` : 'No items available yet.'}
        </div>
      {/if}

      {#if allowCreate}
        <div class="border-t border-slate-100 pt-1 mt-1">
          <button
            class="w-full text-left px-3 py-2 text-sm text-aspada-steel font-bold hover:bg-aspada-silver/30 hover:text-aspada-navy rounded-xl flex items-center gap-2 cursor-pointer"
            onclick={handleCreate}
            type="button"
          >
            <span class="i-lucide-plus text-base" aria-hidden="true"></span>
            <span>Create "{search.trim() || 'New'}"</span>
          </button>
        </div>
      {/if}
    </div>
  {/if}
</div>
