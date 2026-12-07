import React from 'react';

import flattenChildren from './flattenChildren';

describe('flattenChildren', () => {
  it('unwraps nested fragments, drops null/false/text, and assigns stable path keys', () => {
    const tree = React.createElement(
      React.Fragment,
      null,
      React.createElement('span', { key: 'a' }, 'A'),
      null,
      false,
      'plain text',
      React.createElement(
        React.Fragment,
        { key: 'group' },
        React.createElement('span', { key: 'b' }, 'B'),
      ),
    );

    const flat = flattenChildren(tree);

    expect(flat).toHaveLength(2);
    expect(flat[0].type).toBe('span');
    expect(flat[0].props).toMatchObject({ children: 'A' });
    expect(flat[1].props).toMatchObject({ children: 'B' });
    expect(flat[0].key).not.toBe(flat[1].key);
  });
});
