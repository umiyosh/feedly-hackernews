import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import react from 'eslint-plugin-react';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const metricRules = {
    complexity: ['warn', { max: 20 }],
    'max-depth': ['warn', 4],
    'max-lines': ['warn', { max: 500, skipBlankLines: true, skipComments: true }],
    'max-lines-per-function': ['warn', { max: 120, skipBlankLines: true, skipComments: true }],
    'max-params': ['warn', 5],
};

export default tseslint.config(
    {
        ignores: ['build/**', 'coverage/**', 'dist/**', 'node_modules/**', 'webstore/**'],
    },
    {
        files: ['**/*.{js,mjs,cjs}'],
        ...eslint.configs.recommended,
        languageOptions: {
            ecmaVersion: 'latest',
            globals: { ...globals.browser, ...globals.node, ...globals.webextensions },
            sourceType: 'module',
        },
        rules: {
            ...metricRules,
            'no-unused-vars': [
                'warn',
                {
                    argsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                },
            ],
        },
    },
    {
        files: ['src/**/*.{ts,tsx}', 'tests/**/*.ts'],
        extends: [eslint.configs.recommended, ...tseslint.configs.recommendedTypeChecked],
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
                ...globals.webextensions,
                afterEach: 'readonly',
                beforeEach: 'readonly',
                describe: 'readonly',
                expect: 'readonly',
                it: 'readonly',
                vi: 'readonly',
            },
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        plugins: { react },
        rules: {
            ...metricRules,
            'no-unused-vars': 'off',
            '@typescript-eslint/no-unused-vars': [
                'warn',
                {
                    argsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                },
            ],
            'react/jsx-uses-react': 'error',
            'react/jsx-uses-vars': 'error',
        },
        settings: { react: { version: '17.0' } },
    },
    {
        files: ['tests/**/*.ts'],
        rules: {
            '@typescript-eslint/require-await': 'off',
        },
    },
    prettier,
);
