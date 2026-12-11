<script lang="ts">
  import pb from '$lib/pb'
  import { uploadAttachment } from '$lib/utils'
  import {
    Collections,
    MetadataCategoryTypeOptions,
    type MetadataResponse,
    type ProjectsResponse,
  } from '$types/pocketbase-types'
  import { onMount } from 'svelte'
  import toast from 'svelte-french-toast'
  import FileUploadTracker from './FileUploadTracker.svelte'

  // Sidebar filter state
  let selectedProjectFilter = $state<string>('')

  // Master list state
  let galleryItems = $state<MetadataResponse[]>([])
  let projects = $state<ProjectsResponse[]>([])
  let loadingGallery = $state(false)

  // Detail form state
  let selectedId = $state<string | null>(null)
  let formTitle = $state('')
  let attachmentIds = $state<string[]>([])
  let formProject = $state<string>('')
  let formLoading = $state(false)
  let fileTracker = $state<ReturnType<typeof FileUploadTracker>>()

  const selectedProjectName = $derived(
    projects.find((p) => p.id === selectedProjectFilter)?.title ?? ''
  )

  async function loadProjects() {
    try {
      projects = await pb.collection(Collections.Projects).getFullList<ProjectsResponse>({
        sort: 'title',
      })
    } catch (err) {
      console.error('Failed to load projects:', err)
      toast.error('Failed to load projects')
    }
  }

  async function loadGallery(projectId: string) {
    if (!projectId) {
      galleryItems = []
      return
    }

    loadingGallery = true
    try {
      const items = await pb.collection(Collections.Metadata).getFullList<MetadataResponse>({
        filter: pb.filter('categoryType = {:category} && summary = {:projectId}', {
          category: MetadataCategoryTypeOptions.gallery,
          projectId,
        }),
        sort: 'title',
      })
      // Ignore stale responses if the user switched projects mid-request
      if (projectId !== selectedProjectFilter) return
      galleryItems = items

      if (items.length > 0) {
        selectItem(items[0])
      } else {
        resetForm(projectId)
      }
    } catch (err) {
      console.error('Failed to load gallery items:', err)
      toast.error('Failed to load gallery items')
    } finally {
      if (projectId === selectedProjectFilter) {
        loadingGallery = false
      }
    }
  }

  function resetForm(projectId = selectedProjectFilter) {
    selectedId = null
    formTitle = ''
    formProject = projectId
    attachmentIds = []
    fileTracker?.clearFiles()
  }

  function handleProjectFilterChange(nextProjectId: string) {
    selectedProjectFilter = nextProjectId
    resetForm(nextProjectId)

    if (!nextProjectId) {
      galleryItems = []
      return
    }

    loadGallery(nextProjectId)
  }

  onMount(async () => {
    await loadProjects()
  })

  function selectItem(item: MetadataResponse | null) {
    selectedId = item?.id ?? null
    formTitle = item?.title ?? ''
    formProject = item?.summary ?? selectedProjectFilter
    attachmentIds = item?.attachments ?? []
    fileTracker?.clearFiles()
  }

  function newItem() {
    resetForm(selectedProjectFilter)
  }

  async function saveGalleryItem() {
    if (!formProject) {
      toast.error('Please assign a project')
      return
    }

    formLoading = true

    try {
      let newAttachments: string[] = []
      const selectedFiles = fileTracker?.getSelectedFiles() || []

      if (selectedFiles.length > 0) {
        const uploadTitle = formTitle || 'Gallery Upload'
        const uploadedIds = await uploadAttachment(uploadTitle, selectedFiles)
        if (uploadedIds.length === 0) {
          throw new Error('File upload failed')
        }
        newAttachments = uploadedIds
      }

      const finalAttachmentIds = [...attachmentIds, ...newAttachments]

      const data = {
        title: formTitle.trim() || 'Temp Title',
        attachments: finalAttachmentIds,
        categoryType: MetadataCategoryTypeOptions.gallery,
        summary: formProject,
      }

      let record: MetadataResponse

      if (selectedId) {
        record = await pb
          .collection(Collections.Metadata)
          .update<MetadataResponse>(selectedId, data)

        toast.success('Gallery item updated successfully')
      } else {
        record = await pb.collection(Collections.Metadata).create<MetadataResponse>(data)

        if (!formTitle.trim()) {
          record = await pb
            .collection(Collections.Metadata)
            .update<MetadataResponse>(record.id, { title: record.id })
        }

        toast.success('Gallery item created successfully')
      }

      // If moved to another project, follow it or reload current project
      if (formProject !== selectedProjectFilter) {
        selectedProjectFilter = formProject
      }

      await loadGallery(selectedProjectFilter)
      const refreshed = galleryItems.find((g) => g.id === record.id) ?? record
      selectItem(refreshed)
    } catch (err: any) {
      console.error('PocketBase error:', err?.response?.data || err)
      toast.error(err?.message ?? 'Save failed')
    } finally {
      formLoading = false
    }
  }

  async function deleteItem(id: string) {
    if (!confirm('Delete this gallery item? This will NOT delete attachments.')) return

    try {
      await pb.collection(Collections.Metadata).delete(id)
      toast.success('Gallery item deleted successfully')
      await loadGallery(selectedProjectFilter)
    } catch (err: any) {
      toast.error(err?.message ?? 'Delete failed')
    }
  }
</script>

<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
  <!-- LEFT SIDEBAR -->
  <div class="md:col-span-1">
    <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl sticky top-6">
      <div class="flex items-center justify-between mb-6">
        <h3 class="font-bold text-slate-900">Gallery Library</h3>

        <button
          type="button"
          onclick={newItem}
          disabled={!selectedProjectFilter}
          class="text-xs text-white bg-slate-900 px-4 py-2 rounded-full font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-aspada-steel transition-colors"
        >
          + Create New
        </button>
      </div>

      <!-- PROJECT FILTER -->
      <div class="mb-6">
        <label for="select-project" class="block text-xs font-bold text-slate-500 uppercase mb-2">
          Select Project
        </label>

        <select
          id="select-project"
          value={selectedProjectFilter}
          onchange={(e) => handleProjectFilterChange(e.currentTarget.value)}
          class="w-full p-3 rounded-2xl border-2 border-slate-100 focus:border-aspada-gold outline-none"
        >
          <option value="">-- Choose Project --</option>
          {#each projects as project (project.id)}
            <option value={project.id}>
              {project.title}
            </option>
          {/each}
        </select>
      </div>

      <!-- GALLERY LIST -->
      {#if !selectedProjectFilter}
        <div class="text-center py-12 text-sm text-slate-400">
          Select a project to view galleries
        </div>
      {:else if loadingGallery}
        <div class="space-y-3" aria-busy="true">
          <div class="h-16 rounded-2xl bg-slate-100 animate-pulse"></div>
          <div class="h-16 rounded-2xl bg-slate-100 animate-pulse"></div>
        </div>
      {:else}
        <div class="space-y-3 max-h-[70vh] overflow-auto pr-2">
          {#each galleryItems as item (item.id)}
            <button
              type="button"
              class="w-full text-left p-4 rounded-2xl border-2 cursor-pointer transition-all"
              class:bg-slate-50={selectedId === item.id}
              class:border-[#d4af37]={selectedId === item.id}
              class:border-transparent={selectedId !== item.id}
              onclick={() => selectItem(item)}
            >
              <div class="font-bold text-sm truncate">
                {item.title || 'Untitled Gallery'}
              </div>

              <div class="text-[10px] mt-2 text-aspada-gold font-bold uppercase">
                {item.attachments?.length || 0} Assets
              </div>
            </button>
          {:else}
            <div class="text-center py-10 px-4 text-sm text-slate-500 bg-slate-50 rounded-2xl">
              <p class="font-semibold text-slate-700">No galleries for this project</p>
              <p class="text-xs text-slate-400 mt-1">
                Use the form on the right to publish the first gallery for {selectedProjectName ||
                  'this project'}.
              </p>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <!-- RIGHT PANEL -->
  <div class="md:col-span-2">
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl p-8 space-y-8">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            {selectedId ? 'Editing Gallery' : 'New Gallery'}
          </p>
          <h4 class="text-xl font-extrabold text-aspada-navy">
            {selectedId
              ? formTitle || 'Untitled Gallery'
              : selectedProjectName
                ? `Add Gallery to ${selectedProjectName}`
                : 'Select a project to begin'}
          </h4>
        </div>
        {#if selectedId}
          <span class="text-xs font-mono bg-slate-100 text-slate-500 px-3 py-1 rounded-full">
            ID: {selectedId}
          </span>
        {/if}
      </div>

      <!-- Project Assignment -->
      <section>
        <label for="assign-project" class="block text-sm font-bold uppercase mb-3">
          Assign Project
        </label>

        <select
          id="assign-project"
          bind:value={formProject}
          class="w-full p-4 border-2 border-slate-100 rounded-2xl focus:border-aspada-gold"
        >
          <option value="">-- Choose Project --</option>
          {#each projects as project (project.id)}
            <option value={project.id}>{project.title}</option>
          {/each}
        </select>
      </section>

      <!-- Title -->
      <section>
        <label for="gallery-title" class="block text-xs font-bold uppercase mb-2">
          Gallery Title
        </label>
        <input
          id="gallery-title"
          type="text"
          bind:value={formTitle}
          class="w-full p-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-aspada-gold"
          placeholder="Enter gallery title"
        />
      </section>

      <!-- Upload -->
      {#key `${selectedProjectFilter}-${selectedId ?? 'new'}`}
        <FileUploadTracker
          bind:this={fileTracker}
          label="Upload Media"
          bind:attachmentIds
          maxFiles={10}
          accept="image/*"
        />
      {/key}

      <!-- Actions -->
      <div class="flex flex-wrap items-center gap-4 pt-4">
        <button
          type="button"
          onclick={saveGalleryItem}
          disabled={formLoading || !formProject}
          class="bg-aspada-gold text-white px-8 py-3 rounded-2xl font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          {formLoading ? 'Processing…' : selectedId ? 'Save Changes' : 'Publish'}
        </button>

        <button
          type="button"
          onclick={newItem}
          class="px-6 py-3 text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          Reset
        </button>

        {#if selectedId}
          <button
            type="button"
            onclick={() => deleteItem(selectedId!)}
            class="text-red-500 hover:text-red-700 ml-auto font-semibold cursor-pointer"
          >
            Delete Permanently
          </button>
        {/if}
      </div>
    </div>
  </div>
</div>
