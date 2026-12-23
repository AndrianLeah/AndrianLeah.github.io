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
/* A line takes 420 ms and the next one sets off 26 ms later, on the first visit as with the switch */
.overlay__col {
	--after: calc((var(--i) - 1) * 26ms);
	position: relative; border: 0 solid var(--line); border-left-width: 1px;
	transform-origin: top;
	transition: transform 420ms var(--spring) var(--after);
}
.overlay__col:last-child { border-right-width: 1px; }
:root[data-grid='off'] .overlay__col { transform: scaleY(0); }
@media (max-width: 1023px) {
	.overlay__col:nth-child(n + 5) { display: none; }
	.overlay__col:nth-child(4) { border-right-width: 1px; }
}

/* The first drawing of a visit (src/boot/drawing.js), by CSS alone, as it can't wait for the app: each line comes down
   the window, which starts under the bar, and what is further down the page is simply there */
:root[data-drawing] .overlay__col { --window: calc(100vh - 52px); border-color: transparent; }
:root[data-drawing] .overlay__col::before, :root[data-drawing] .overlay__col::after { content: ''; position: absolute; inset: 0 -1px auto; height: var(--window); border: inherit; border-color: var(--line); }
:root[data-drawing] .overlay__col::after { inset-block: var(--window) 0; height: auto; }
:root[data-drawing] .overlay__col::before { transform-origin: top; animation: draw 420ms var(--spring) var(--after) backwards; }
@keyframes draw { from { transform: scaleY(0); } }
</style>
