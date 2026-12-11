<script lang="ts">
  import { VouchersVoucherTypeOptions, type VoucherLineItemInput } from '../types/finance.types'
  import {
    computeLineTotalMinor,
    computeVoucherTotalMinor,
    formatINR,
    rupeesToPaise,
  } from '../utils/money'
  import { getCategoriesForVoucherType } from '../utils/voucher-constants'
  import FinancialAmount from './FinancialAmount.svelte'

  interface Props {
    voucherType: VouchersVoucherTypeOptions
    items: VoucherLineItemInput[]
    fieldErrors?: Record<string, string>
  }

  let { voucherType, items = $bindable([]), fieldErrors = {} }: Props = $props()

  const categories = $derived(getCategoriesForVoucherType(voucherType))
  const totalMinor = $derived(computeVoucherTotalMinor(items))

  function addLine() {
    items = [
      ...items,
      {
        description: '',
        category: categories[0].value,
        quantity: 1,
        unit: 'nos',
        unitPriceMinor: 0,
        sortOrder: items.length,
      },
    ]
  }

  function removeLine(index: number) {
    if (items.length <= 1) return
    items = items.filter((_, i) => i !== index).map((item, i) => ({ ...item, sortOrder: i }))
  }

  function moveLine(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    items = next.map((item, i) => ({ ...item, sortOrder: i }))
  }

  function updateUnitPrice(index: number, value: string) {
    const minor = rupeesToPaise(value)
    items[index].unitPriceMinor = Number.isNaN(minor) ? 0 : Math.max(0, minor)
  }

  function updateQuantity(index: number, value: string) {
    const qty = Number.parseFloat(value)
    items[index].quantity = Number.isFinite(qty) && qty > 0 ? qty : 0
  }
</script>

<div class="space-y-3">
  <div class="flex items-center justify-between">
    <div>
      <h3 class="text-sm font-bold text-aspada-navy">Line Items</h3>
      <p class="text-xs text-aspada-steel">
        Provisional totals shown below; backend recalculates authoritative totals on save/post.
      </p>
    </div>
    <button
      type="button"
      onclick={addLine}
      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-aspada-navy text-white text-xs font-bold hover:bg-aspada-steel transition-colors cursor-pointer"
    >
      <span class="i-lucide-plus text-sm" aria-hidden="true"></span>
      Add Line
    </button>
  </div>

  {#if fieldErrors.items}
    <p class="text-xs font-medium text-rose-600" role="alert">{fieldErrors.items}</p>
  {/if}

  <div class="space-y-3">
    {#each items as item, idx (idx)}
      {@const lineTotal = computeLineTotalMinor(item.quantity, item.unitPriceMinor)}
      {@const descErr = fieldErrors[`items.${idx}.description`]}
      {@const catErr = fieldErrors[`items.${idx}.category`]}
      {@const qtyErr = fieldErrors[`items.${idx}.quantity`]}
      {@const priceErr = fieldErrors[`items.${idx}.unitPriceMinor`]}

      <div class="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-aspada-steel">
            Line #{idx + 1}
          </span>
          <div class="flex items-center gap-1">
            <button
              type="button"
              disabled={idx === 0}
              onclick={() => moveLine(idx, -1)}
              title="Move up"
              class="p-1 rounded-lg text-aspada-steel hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
            >
              <span class="i-lucide-arrow-up text-sm block" aria-hidden="true"></span>
              <span class="sr-only">Move line up</span>
            </button>
            <button
              type="button"
              disabled={idx === items.length - 1}
              onclick={() => moveLine(idx, 1)}
              title="Move down"
              class="p-1 rounded-lg text-aspada-steel hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
            >
              <span class="i-lucide-arrow-down text-sm block" aria-hidden="true"></span>
              <span class="sr-only">Move line down</span>
            </button>
            <button
              type="button"
              disabled={items.length <= 1}
              onclick={() => removeLine(idx)}
              title="Remove line"
              class="p-1 rounded-lg text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
            >
              <span class="i-lucide-trash-2 text-sm block" aria-hidden="true"></span>
              <span class="sr-only">Remove line</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div class="sm:col-span-5">
            <label class="block text-[11px] font-bold uppercase text-aspada-steel mb-1">
              Description <span class="text-rose-600">*</span>
              <input
                type="text"
                bind:value={item.description}
                placeholder="Item or service description"
                class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-normal normal-case text-aspada-navy"
              />
            </label>
            {#if descErr}
              <p class="text-xs text-rose-600">{descErr}</p>
            {/if}
          </div>

          <div class="sm:col-span-3">
            <label class="block text-[11px] font-bold uppercase text-aspada-steel mb-1">
              Category <span class="text-rose-600">*</span>
              <select
                bind:value={item.category}
                class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-normal normal-case text-aspada-navy"
              >
                {#each categories as cat (cat.value)}
                  <option value={cat.value}>{cat.label}</option>
                {/each}
              </select>
            </label>
            {#if catErr}
              <p class="text-xs text-rose-600">{catErr}</p>
            {/if}
          </div>

          <div class="grid grid-cols-2 sm:col-span-4 gap-2">
            <div>
              <label class="block text-[11px] font-bold uppercase text-aspada-steel mb-1">
                Qty <span class="text-rose-600">*</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={item.quantity}
                  oninput={(e) => updateQuantity(idx, (e.currentTarget as HTMLInputElement).value)}
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm font-normal normal-case text-aspada-navy"
                />
              </label>
              {#if qtyErr}
                <p class="text-xs text-rose-600">{qtyErr}</p>
              {/if}
            </div>

            <div>
              <label class="block text-[11px] font-bold uppercase text-aspada-steel mb-1">
                Unit
                <input
                  type="text"
                  bind:value={item.unit}
                  placeholder="nos, kg, sqft"
                  class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm font-normal normal-case text-aspada-navy"
                />
              </label>
            </div>
          </div>
        </div>

        <div
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100"
        >
          <div class="w-full sm:w-52">
            <label class="block text-[11px] font-bold uppercase text-aspada-steel mb-1">
              Unit Price (₹) <span class="text-rose-600">*</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={(item.unitPriceMinor / 100).toFixed(2)}
                onchange={(e) => updateUnitPrice(idx, (e.currentTarget as HTMLInputElement).value)}
                class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-mono font-normal normal-case text-aspada-navy"
              />
            </label>
            {#if priceErr}
              <p class="text-xs text-rose-600">{priceErr}</p>
            {/if}
          </div>

          <div class="text-right">
            <p class="text-[11px] font-bold uppercase text-aspada-steel">Line Total</p>
            <p class="text-base font-bold">
              <FinancialAmount amountMinor={lineTotal} type={voucherType} />
            </p>
          </div>
        </div>
      </div>
    {/each}
  </div>

  <!-- Voucher Totals Bar -->
  <div
    class="rounded-2xl border border-aspada-navy/15 bg-aspada-cream/60 px-5 py-4 flex items-center justify-between"
  >
    <div>
      <p class="text-xs font-bold uppercase tracking-wider text-aspada-steel">
        Provisional Voucher Total ({items.length}
        {items.length === 1 ? 'line' : 'lines'})
      </p>
      <p class="text-[11px] text-aspada-steel/80">INR (₹) — Stored internally in paise</p>
    </div>
    <div class="text-2xl font-extrabold text-aspada-navy font-mono tabular-nums">
      {formatINR(totalMinor)}
    </div>
  </div>
</div>
