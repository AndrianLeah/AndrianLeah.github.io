<template>
	<!-- The twelve columns of the layout, drawn in; the "grid overlay" parameter takes them away -->
	<div class="overlay no-print" aria-hidden="true">
		<div class="wrap grid12 overlay__cols">
			<span v-for="i in 12" :key="i" class="overlay__col" :style="{ '--i': i }" />
		</div>
	</div>
</template>

<style scoped>
.overlay { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.overlay__cols { height: 100%; }
.overlay__col {
	border-left: 1px solid var(--line);
	transform-origin: top;
	transition: transform 600ms cubic-bezier(0.2, 0, 0, 1) calc(var(--i) * 35ms), opacity 300ms;
}
.overlay__col:last-child { border-right: 1px solid var(--line); }
:root[data-grid='off'] .overlay__col { transform: scaleY(0); opacity: 0; transition-delay: 0ms; }
@media (max-width: 1023px) {
	.overlay__col:nth-child(n + 5) { display: none; }
	.overlay__col:nth-child(4) { border-right: 1px solid var(--line); }
}
</style>
