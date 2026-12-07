import {
  EMPTY_NAVIGATION_STATE,
  getPreviousEntry,
  isAuthPath,
  isInternalPath,
  isReturnableOrigin,
  parseNavigationState,
  recordNavigation,
  setPageLabel,
  splitHref,
} from './navigationStack';

describe('navigationStack', () => {
  it('validates internal paths and splits hrefs cleanly', () => {
    expect(isInternalPath('/orders?page=2')).toBe(true);
    expect(isInternalPath('//evil.com')).toBe(false);
    expect(isInternalPath('https://example.com')).toBe(false);

    expect(splitHref('/orders/?page=2#top')).toEqual({ path: '/orders', href: '/orders?page=2' });
    expect(splitHref('/')).toEqual({ path: '/', href: '/' });
  });

  it('identifies auth and non-returnable paths', () => {
    expect(isAuthPath('/login')).toBe(true);
    expect(isAuthPath('/acceder/sso')).toBe(true);
    expect(isReturnableOrigin('/login')).toBe(false);
    expect(isReturnableOrigin('/orders/crear')).toBe(false);
    expect(isReturnableOrigin('/orders/editar/12')).toBe(false);
    expect(isReturnableOrigin('/orders/12')).toBe(true);
  });

  it('records navigations, trims loops, and resolves previous entries with canUseBack', () => {
    const t0 = 1_000_000;
    let state = recordNavigation(EMPTY_NAVIGATION_STATE, { href: '/orders?page=2', key: 'k1' }, t0);
    state = recordNavigation(state, { href: '/orders/42', key: 'k2' }, t0 + 100);

    const prev = getPreviousEntry(state, '/orders/42', isReturnableOrigin, t0 + 200);
    expect(prev).not.toBeNull();
    expect(prev?.entry.href).toBe('/orders?page=2');
    expect(prev?.canUseBack).toBe(true);

    // Revisiting /orders trims the stack back to /orders
    state = recordNavigation(state, { href: '/orders?page=3', key: 'k3' }, t0 + 300);
    expect(state.stack).toHaveLength(1);
    expect(state.stack[0].href).toBe('/orders?page=3');
  });

  it('stores page labels and defensively parses serialized state', () => {
    const state = setPageLabel(
      EMPTY_NAVIGATION_STATE,
      '/orders/42',
      'ORD-42',
      'el pedido',
      { label: 'Pedidos', href: '/orders' },
      100,
    );
    expect(state.labels['/orders/42']).toMatchObject({ label: 'ORD-42', kind: 'el pedido' });

    const parsed = parseNavigationState(JSON.stringify(state));
    expect(parsed.labels['/orders/42']?.parent).toEqual({ label: 'Pedidos', href: '/orders' });
    expect(parseNavigationState('invalid-json')).toEqual(EMPTY_NAVIGATION_STATE);
  });
});
