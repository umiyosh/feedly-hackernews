import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'jsdom',
        globals: true,
        include: ['tests/**/*.test.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json-summary', 'html'],
            include: ['src/js/**/*.{ts,tsx}'],
            exclude: [
                // Chrome event registration and live Feedly DOM wiring are covered manually.
                'src/js/background.ts',
                'src/js/content.ts',
                'src/js/options.tsx',
                // React option-page rendering is verified in Chrome; pure option merging is tested.
                'src/js/components/**',
            ],
            thresholds: {
                perFile: true,
                lines: 80,
                statements: 80,
                functions: 80,
                branches: 70,
            },
        },
    },
});
