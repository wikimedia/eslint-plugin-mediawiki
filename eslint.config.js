'use strict';

const { defineConfig } = require( 'eslint/config' );
const wikimedia = require( 'eslint-config-wikimedia/flat' );
const eslintPlugin = require( 'eslint-plugin-eslint-plugin' );

module.exports = defineConfig( [
	{
		ignores: [ 'coverage/', 'tests/integration/fixtures/' ]
	},
	...wikimedia( 'common', 'node', 'language/es2016' ),
	eslintPlugin.configs[ 'flat/all' ],
	{
		rules: {
			'eslint-plugin/prefer-message-ids': 'off',
			'eslint-plugin/require-meta-docs-description': 'off',
			'eslint-plugin/require-meta-docs-url': 'off',
			'eslint-plugin/test-case-property-ordering': [ 'error',
				[ 'code', 'output', 'filename', 'options', 'languageOptions', 'settings', 'errors' ]
			]
		}
	},
	{
		files: [ 'tests/**' ],
		extends: [ wikimedia( 'mocha', 'language/es2019' ) ]
	},
	{
		files: [ 'tests/integration/**' ],
		rules: {
			'es-x/no-async-functions': 'off',
			'mocha/no-setup-in-describe': 'off',
			'security/detect-non-literal-fs-filename': 'off',
			'security/detect-non-literal-regexp': 'off',
			'security/detect-non-literal-require': 'off'
		}
	}
] );
