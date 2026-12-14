'use strict';

const utils = require( '../utils.js' );

module.exports = {
	meta: {
		type: 'suggestion',
		docs: {
			description: 'Prohibits dynamic i18n message keys in Vue templates',
			recommended: true
		},
		schema: [],
		messages: {
			'dynamic-i18n': 'Dynamic message keys should not be used in templates. Use a computed property instead.'
		}
	},
	create( context ) {
		const parserServices = utils.getSourceCode( context ).parserServices;
		// Only vue-eslint-parser gives this function, so skip other files.
		if ( !parserServices.defineTemplateBodyVisitor ) {
			return {};
		}
		return parserServices.defineTemplateBodyVisitor( {
			"VExpressionContainer CallExpression[callee.name='$i18n']"( node ) {
				if ( node.arguments.length > 0 && node.arguments[ 0 ].type !== 'Literal' ) {
					context.report( { node, messageId: 'dynamic-i18n' } );
				}
			},
			"VAttribute[directive=true][key.name.name='i18n-html']"( node ) {
				if ( node.key.argument && node.key.argument.type === 'VExpressionContainer' ) {
					context.report( { node, messageId: 'dynamic-i18n' } );
				}
			}
		} );
	}
};
