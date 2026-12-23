// What the type check can't see. Layout is not linted: the code keeps short things on one line on purpose, and no
// formatter runs over it (.editorconfig holds the tabs and the line endings).
import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'
import ts from 'typescript-eslint'

export default ts.config(
	{ ignores: ['dist/', '.prerender/', 'coverage/', 'test-results/', 'playwright-report/', 'design/', 'public/', 'src/tv/stage-art.ts'] },
	js.configs.recommended,
	...ts.configs.recommended,
	// With types where TypeScript alone can read them; the components' types are vue-tsc's job
	{ files: ['src/**/*.ts', 'build/**/*.ts', 'tests/**/*.ts'], ignores: ['src/app.ts'], extends: [ts.configs.recommendedTypeCheckedOnly] },
	...vue.configs['flat/essential'],
	{
		languageOptions: {
			globals: globals.browser,
			parserOptions: { parser: ts.parser },
		},
		rules: {
			eqeqeq: ['error', 'always'],
			'@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
			'@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true, varsIgnorePattern: '^_' }],
			// Mine are named for what they are (Redlines): no HTML element will take the name
			'vue/multi-word-component-names': 'off',
			// TypeScript knows which names exist
			'no-undef': 'off',
			'vue/block-lang': ['error', { script: { lang: 'ts' } }],
			'vue/define-macros-order': 'error',
			'vue/no-unused-refs': 'error',
			'vue/no-unused-emit-declarations': 'error',
			'vue/no-useless-v-bind': 'error',
			'vue/prefer-true-attribute-shorthand': 'error',
			'vue/component-name-in-template-casing': ['error', 'PascalCase', { registeredComponentsOnly: false, ignores: ['component'] }],
		},
	},
	{
		// The first scripts run as they are written, in any browser, before anything else
		files: ['src/boot/*.js'],
		languageOptions: { sourceType: 'script', ecmaVersion: 5 },
		rules: { 'no-var': 'off', 'no-empty': 'off', '@typescript-eslint/no-unused-vars': ['error', { caughtErrors: 'none' }] },
	},
	{ files: ['src/**/*.ts'], languageOptions: { parserOptions: { project: './tsconfig.json' } } },
	{ files: ['src/entry-server.ts', 'build/**/*.ts', 'tests/**/*.ts'], languageOptions: { parserOptions: { project: './tsconfig.node.json' } } },
	{ files: ['build/**', 'scripts/**', 'tests/**', '*.config.*'], languageOptions: { globals: globals.node } },
	// To lint, unlike vue-tsc, a .vue file has no type
	{ files: ['tests/{unit,dom}/*.ts'], rules: { '@typescript-eslint/no-unsafe-argument': 'off' } },
)
