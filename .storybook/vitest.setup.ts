// Storybook 11's Vitest addon applies the project annotations itself, from
// .storybook/preview and from the addons registered in .storybook/main.
// Calling setProjectAnnotations here as well now fails with
// SB_ADDON_VITEST_0002, so this setup file is left with nothing to do. It is
// kept so the storybook project's setupFiles in vite.config.ts are unchanged.
export {};
