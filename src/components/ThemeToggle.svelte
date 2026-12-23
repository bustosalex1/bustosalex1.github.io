<script lang="ts">
    import Moon from "~icons/line-md/sunny-outline-to-moon-alt-loop-transition";
    import Sun from "~icons/line-md/moon-alt-to-sunny-outline-loop-transition";
    import { onMount } from "svelte";
    import { MediaQuery } from "svelte/reactivity";

    const prefersDark = new MediaQuery("(prefers-color-scheme: dark)");
    const systemTheme = $derived(prefersDark.current ? "dark" : "light");
    let override = $state<"light" | "dark" | null>(null);
    const theme = $derived(override ?? systemTheme);
    const next = $derived(theme === "dark" ? "light" : "dark");
    const label = $derived(
        next === systemTheme
            ? `Switch to ${next} mode and follow system settings`
            : `Switch to ${next} mode`,
    );

    onMount(() => {
        const stored = document.documentElement.dataset.theme;
        if (stored === "light" || stored === "dark") override = stored;
    });

    function toggleTheme() {
        // Only an explicit switch back to the system theme clears the override.
        override = next === systemTheme ? null : next;
        const root = document.documentElement;
        if (override) root.dataset.theme = override;
        else delete root.dataset.theme;

        try {
            if (override) localStorage.setItem("theme", override);
            else localStorage.removeItem("theme");
        } catch {
            // The selection still applies to this page if storage is blocked.
        }
    }
</script>

<button
    type="button"
    aria-label={label}
    title={label}
    onclick={toggleTheme}
    class="w-11 cursor-pointer border-l border-line text-ink-secondary hover:text-primary transition-all duration-150 hover:bg-primary/10"
>
    {#if theme === "dark"}
        <Moon aria-hidden="true" class="mx-auto h-5 w-5" />
    {:else}
        <Sun aria-hidden="true" class="mx-auto h-5 w-5" />
    {/if}
</button>
