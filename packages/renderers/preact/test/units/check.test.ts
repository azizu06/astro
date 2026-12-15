import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { h } from 'preact';
import renderer from '../../dist/server.js';

function Notice({ show }: { show: boolean }) {
	return show ? h('p', null, 'Notice') : null;
}

// A React element, as returned by a hookless React component.
function ReactLike() {
	return { $$typeof: Symbol.for('react.transitional.element'), type: 'p', props: {}, key: null };
}

function Throws(): null {
	throw new Error('boom');
}

function check(Component: any, options: Record<string, unknown>, props: Record<string, unknown>) {
	return renderer.check.call({ result: {}, options } as any, Component, props, {}, {
		componentUrl: '/src/preact/Component.tsx',
	} as any);
}

describe('check', () => {
	it('claims an empty render when the include filter matches the component', async () => {
		assert.equal(await check(Notice, { include: /\/src\/preact\// }, { show: false }), true);
	});

	it('rejects an empty render without an include/exclude filter', async () => {
		assert.equal(await check(Notice, {}, { show: false }), false);
	});

	it('rejects a component that the include filter does not match', async () => {
		assert.equal(await check(Notice, { include: /\/src\/react\// }, { show: true }), false);
	});

	it('rejects a React element even when the filter matches', async () => {
		assert.equal(await check(ReactLike, { include: /\.tsx$/ }, {}), false);
	});

	it('rethrows render errors when the filter matches', async () => {
		await assert.rejects(check(Throws, { include: /\/src\/preact\// }, {}), /boom/);
	});

	it('swallows render errors without a filter', async () => {
		assert.equal(await check(Throws, {}, {}), false);
	});
});
