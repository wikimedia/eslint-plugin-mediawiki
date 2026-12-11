'use strict';

const rule = require( '../../src/rules/msg-doc' );
const RuleTester = require( '../rule-tester' );
const outdent = require( 'outdent' );

const error = 'All possible message keys should be documented. See https://w.wiki/4r9a for details.';

// ESLint 8 parses ES5 by default. We can remove most `ecmaVersion` options
// when ESLint 8 support is dropped.
const ruleTester = new RuleTester();
ruleTester.run( 'msg-doc', rule, {
	valid: [
		outdent`
		// The following messages are used here:
		// * foo-baz
		// * foo-quux
		display( mw.msg("foo-" + bar), baz )`,

		outdent`
		// The following messages are used here:
		// * foo-baz
		// * foo-quux
		// * foo-whee
		message = mw.msg("foo-" + bar)`,

		outdent`
		$foo
			// The following messages are used here:
			// * foo-baz
			// * foo-quux
			.text(mw.msg("foo-" + bar))`,

		outdent`
		// The following messages are used here:
		// * foo-baz
		// * foo-quux
		this.$i18n("foo-" + bar)`,

		// The comment for the first variable declaration may be inside the var statement...
		outdent`
		function foo() {
			var
				// This can produce:
				// * foo-x
				// * foo-y
				first = mw.msg( 'foo-' + baz ),
				// This can produce:
				// * bar-x
				// * bar-y
				second = mw.msg( 'bar-' + baz );
		}`,

		// ...or above the var statement
		outdent`
		function foo() {
			// This can produce:
			// * foo-x
			// * foo-y
			var first = mw.msg( 'foo-' + baz ),
				// This can produce:
				// * bar-x
				// * bar-y
				second = mw.msg( 'bar-' + baz );
		}`,

		outdent`
		// This can produce:
		// * foo-x
		// * foo-y
		new mw.Message( 'foo-' + baz)
		`,

		{
			code: outdent`
			function getMessages( items ) {
				return items.map( ( item ) => mw.message( 'foo-' + item + '-bar' ).text() );
			}`,
			languageOptions: { ecmaVersion: 2019 },
			docgen: false
		},

		'message = mw.msg(test ? "foo" : "bar")',

		// Expressions are assumed safe unless they use string concatenation
		'message = mw.msg( key )',
		'message = mw.msg( config.key )',
		'message = new mw.Message( key )',

		'message = mw.msg(test ? (test2 ? "foo" : "bar") : (test2 ? "baz" : "quux"))',

		'message = mw.msg("foo-bar")',

		'message = mw.message("foo-bar").plain()',

		'message = OO.ui.deferMsg("foo-bar")',

		'message = ve.msg("foo-bar")',

		'message = mw.msg()',

		{
			code: 'message = mw.msg(`foo-bar`)',
			languageOptions: { ecmaVersion: 2019 },
			docgen: false
		},

		{
			code: outdent`
			// This can produce:
			// * foo-x
			// * foo-y
			message = mw.msg( \`foo-\${ bar }\` )`,
			languageOptions: { ecmaVersion: 2019 }
		}
	],
	invalid: [
		'message = mw.msg( "foo-" + bar )',
		'message = mw.msg( bar + baz )',
		'message = mw.msg( key += suffix )',

		'message = mw.msg( cond ? "baz" : "foo-" + bar )',
		'message = new mw.Message( cond ? "baz" : "foo-" + bar )',
		'message = this.$i18n( "foo-" + bar )',

		// Not enough messages
		outdent`
		// This can produce:
		// * foo-bar-baz
		message = mw.msg( "foo-" + bar )`,

		// Not enough messages (duplicate)
		outdent`
		// This can produce:
		// * foo-bar-baz
		// * foo-bar-baz
		message = mw.msg( "foo-" + bar )`,

		// Wrong format
		outdent`
		// This constructs foo-baz or foo-quux
		message = mw.msg( "foo-" + bar )`,

		// Block comments are ignored as the extra *'s are confusing
		outdent`
		/**
		 The following messages are used here:
		 * foo-baz
		 * foo-quux
		 */
		display( mw.msg("foo-" + bar), baz )`,

		// A comment for the second variable does not count for the first variable
		outdent`
		function foo() {
			var first = mw.msg( 'foo-' + baz ),
				// This can produce:
				// * bar-x
				// * bar-y
				second = mw.msg( 'bar-' + baz );
		}`,

		// A comment for the first variable does not count for the second variable
		outdent`
		function foo() {
			var
				// This can produce:
				// * foo-x
				// * foo-y
				first = mw.msg( 'foo-' + baz ),
				second = mw.msg( 'bar-' + baz );
		}`,

		// A comment above the var statement only counts for the first variable, not the second
		outdent`
		function foo() {
			// This can produce:
			// * foo-x
			// * foo-y
			var first = mw.msg( 'foo-' + baz ),
				second = mw.msg( 'bar-' + baz );
		}`,

		// A comment elsewhere in the function does not count for a variable declaration
		outdent`
		function foo() {
			var first = mw.msg( 'foo-' + baz ), second;
			bar.quux();
			// This can produce:
			// * bar-x
			// * bar-y
			second = mw.msg( 'bar-' + baz );
		}`,

		{
			code: 'message = mw.msg( `foo-${ bar }` )',
			languageOptions: { ecmaVersion: 2019 }
		}

	].map( ( test ) => Object.assign( {
		errors: [ error ]
	}, typeof test === 'string' ? { code: test } : test ) )
} );
