<script lang="ts">
  import { sendBridgeReply } from '../../state/app.svelte';
  import Composer from '../chat/Composer.svelte';

  let { roomId, onSent }: { roomId: string; onSent?: () => void } = $props();
</script>

<Composer
  onSubmit={(text) => sendBridgeReply(roomId, text)}
  placeholder="ตอบกลับเข้ากลุ่ม LINE ผ่าน Bridge…"
  ariaLabel="ตอบกลับเข้ากลุ่ม LINE ผ่าน Bridge"
  sendLabel="ส่งผ่าน Bridge"
  showSendLabel
  {onSent}
/>
