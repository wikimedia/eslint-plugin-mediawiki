'use strict';

const rule = require( '../../src/rules/class-doc' );
const RuleTester = require( '../rule-tester' );
const outdent = require( 'outdent' );

// Links to https://www.mediawiki.org/wiki/Special:MyLanguage/Manual:Coding_conventions/CSS#Constructed_class_names
const error = 'All possible CSS classes should be documented. See https://w.wiki/PS2 for details.';

const ruleTester = new RuleTester( {
	languageOptions: { ecmaVersion: 2019 }
} );
ruleTester.run( 'class-doc', rule, {
	valid: [
		// == jQuery ==
		outdent`
		// The following CSS classes are used here:
		// * foo-baz
		// * foo-quux
		display( $el.addClass("foo-" + bar), baz )`,

		outdent`
		// The following CSS classes are used here:
		// * foo-baz
		// * foo-quux
		// * foo-whee
		$el.addClass("foo-" + bar)`,

		outdent`
		$foo
			// The following CSS classes are used here:
			// * foo-baz
			// * foo-quux
			.text($el.addClass("foo-" + bar))`,

		{
			code: outdent`
			function addClass( name ) {
				return $el.addClass( "foo-" + name );
			}`,
			docgen: false
		},

		'$el.addClass(test ? "foo" : "bar")',
		'$el.addClass( className )',
		'$el.addClass("foo-bar")',
		'$el.removeClass("foo-bar")',
		'$el.toggleClass("foo-bar")',
		'$el.toggleClass("foo-bar", foo || bar)',

		// Undocumented feature of jQuery methods:
		'$el.addClass(["foo", "bar"])',
		'$el.addClass(["foo", bar])',
		{
			code: '$el.addClass()',
			docgen: false
		},

		// == DOM:className ==
		'element.className = "foo"',
		'element.className = someClass',
		{
			code: 'element["className"] = "foo"',
			docgen: false
		},
		'element.className = cond ? "foo" : "bar"',
		{
			code: 'element.className = `foo`',
			docgen: false
		},
		outdent`
		// The following classes are used here:
		// * foo-bar-baz
		// * foo-quux-baz
		element.className = \`foo foo-\${ bar }-baz\``,

		// == DOM:classList ==
		'element.classList.add("foo", "bar")',
		'element.classList.remove("foo", "bar")',
		'element.classList.replace("foo", "bar")',
		'element.classList.toggle("foo")',
		'element.classList.toggle("foo", bar || baz)',

		// Non-classList "add"
		'object.property.add("foo" + bar)',

		'foo("bar").add("foo" + bar)',

		'add("foo" + bar)',

		// == OOUI ==
		'new OO.ui.ButtonWidget( { classes: ["foo"] } )',
		'new OO.ui.ButtonWidget( { classes: dynamicClasses } )',

		{
			code: 'new OO.ui.ButtonWidget( { "classes": ["foo"] } )',
			docgen: false
		},

		// Ternary in array
		'new OO.ui.ButtonWidget( { classes: ["foo", enabled ? "enabled" : "disabled"] } )',

		// Array in ternary
		'new OO.ui.ButtonWidget( { classes: enabled ? ["foo", "bar"] : ["baz", "quux"] } )',

		// Ternary in ternary
		'new OO.ui.ButtonWidget( { classes: enabled ? ( framed ? "ef": "eu" ) : ( framed ? "df" : "du" ) } )',

		// No classes
		'new OO.ui.ButtonWidget( { framed: false } )',

		// ES2019 object spread
		{
			code: 'new OO.ui.ButtonWidget( { framed: false, ...config } )',
			docgen: false
		},

		// JSON input
		{
			code: '{ "classes": { "foo": "bar" } }',
			languageOptions: { parser: require( 'eslint-plugin-json-es' ) },
			docgen: false
		}
	],
	invalid: (
		[
			// == jQuery ==
			'$el.addClass( "foo-" + bar )',
			'$el.addClass( bar + baz )',

			// Not enough classes
			outdent`
			// This can produce:
			// * foo-bar-baz
			$el.addClass( "foo-" + bar )`,

			// Wrong format
			outdent`
			// This constructs foo-baz or foo-quux
			$el.addClass( "foo-" + bar )`,

			// Block comments are ignored as the extra `*`'s are confusing
			outdent`
			/**
			 The following CSS classes are used here:
			 * foo-baz
			 * foo-quux
			 */
			display( $el.addClass("foo-" + bar), baz )`,

			// == DOM:classList ==
			'element.classList.add("foo", "bar" + baz)',
			'element.classList.remove("foo", "bar" + baz)',
			'element.classList.replace("foo", "bar" + baz)',
			'element.classList.toggle("bar" + baz)',
			'element.classList.toggle("bar" + baz, foo || bar)',

			// == DOM:className ==
			'element.className = "foo" + bar',
			'element.className = cond ? "foo" : "bar" + baz',
			'element.className = `foo foo-${ bar }-baz`',
			'element.classList.add(`foo-${ bar }`)',

			// == OOUI ==
			'new OO.ui.ButtonWidget( { classes: ["foo-" + bar] } )',
			{
				code: 'new OO.ui.ButtonWidget( { "classes": ["foo-" + bar] } )',
				docgen: false
			},
			'new OO.ui.ButtonWidget( { classes: ["foo", enabled ? "enabled" + mode : "disabled"] } )'
		].map( ( test ) => Object.assign( {
			errors: [ error ]
		}, typeof test === 'string' ? { code: test } : test ) )
	)
} );
