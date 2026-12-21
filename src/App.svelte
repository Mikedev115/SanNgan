<script lang="ts">
  import AppShell from './lib/ui/AppShell.svelte';
  import Toast from './lib/ui/Toast.svelte';
  import ChatView from './lib/features/chat/ChatView.svelte';
  import TasksView from './lib/features/tasks/TasksView.svelte';
  import CreateTaskDialog from './lib/features/tasks/CreateTaskDialog.svelte';
  import MiniBaseView from './lib/features/minibase/MiniBaseView.svelte';
  import { nav } from './lib/state/nav.svelte';
</script>

<AppShell>
  {#if nav.view === 'chat'}
    <ChatView />
  {:else if nav.view === 'tasks'}
    <TasksView />
  {:else}
    <MiniBaseView />
  {/if}
</AppShell>
<CreateTaskDialog />
<Toast />
