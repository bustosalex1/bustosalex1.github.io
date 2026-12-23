import { copyFile, mkdir } from "node:fs/promises";
import { dependencies } from "./package.json" with { type: "json" };
import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import Icons from "unplugin-icons/vite";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeCaptionImages from "./src/utils/rehype-caption-images.ts";
import rehypeCaptionTables from "./src/utils/rehype-caption-tables.ts";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

const remarkPlugins = [remarkMath];
const rehypePlugins = [rehypeKatex, rehypeCaptionImages, rehypeCaptionTables];

const fontLicenses = {
    name: "font-licenses",
    hooks: {
        async "astro:build:done"({ dir }) {
            for (const name of Object.keys(dependencies)) {
                if (!name.startsWith("@fontsource/")) continue;

                const family = name.split("/")[1];
                const destination = new URL(`fonts/${family}/`, dir);
                await mkdir(destination, { recursive: true });
                await copyFile(
                    new URL(import.meta.resolve(`${name}/LICENSE`)),
                    new URL("LICENSE.txt", destination),
                );
            }
        },
    },
};

// https://astro.build/config
export default defineConfig({
    integrations: [svelte(), mdx(), sitemap(), fontLicenses],
    site: "https://alexbustos.com",
    markdown: {
        shikiConfig: {
            themes: {
                light: "catppuccin-latte",
                dark: "dracula",
            },
        },
        processor: unified({
            remarkPlugins,
            rehypePlugins,
            gfm: true,
        }),
    },
    vite: {
        assetsInclude: ["**/*.glb", "**/*.mp4"],
        plugins: [
            Icons({
                compiler: "svelte",
                autoInstall: true,
            }),
            Icons({
                compiler: "astro",
                autoInstall: true,
            }),
            tailwindcss(),
        ],
    },
});
