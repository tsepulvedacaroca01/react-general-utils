/** @jest-environment jsdom */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import PermissionGate from './PermissionGate';
import { PermissionsProvider } from './PermissionsContext';
import usePermissions from './usePermissions';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function renderIntoDom(element: React.ReactElement): {
  container: HTMLDivElement;
  unmount: () => void;
} {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  act(() => {
    root.render(element);
  });

  return {
    container,
    unmount: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

function PermissionProbe({
  required,
  mode = 'any',
}: {
  required: string[];
  mode?: 'any' | 'all';
}) {
  const allowed = usePermissions(required, mode);
  return <span data-testid="probe">{allowed ? 'allowed' : 'denied'}</span>;
}

describe('permissions (PermissionsProvider, usePermissions, PermissionGate)', () => {
  it('evaluates any and all modes accurately', () => {
    const { container, unmount } = renderIntoDom(
      <PermissionsProvider permissions={['users.view', 'users.edit']}>
        <PermissionProbe required={['users.view', 'users.delete']} mode="any" />
        <PermissionGate
          permissions={['users.view', 'users.delete']}
          mode="all"
          fallback={<div data-testid="denied">No access</div>}
        >
          <div data-testid="secret">Secret</div>
        </PermissionGate>
        <PermissionGate permissions={['users.view', 'users.edit']} mode="all">
          <div data-testid="granted">Granted</div>
        </PermissionGate>
      </PermissionsProvider>,
    );

    expect(container.querySelector('[data-testid="probe"]')?.textContent).toBe('allowed');
    expect(container.querySelector('[data-testid="secret"]')).toBeNull();
    expect(container.querySelector('[data-testid="denied"]')?.textContent).toBe('No access');
    expect(container.querySelector('[data-testid="granted"]')?.textContent).toBe('Granted');

    unmount();
  });

  it('grants access to superusers regardless of permission list when ready', () => {
    const { container, unmount } = renderIntoDom(
      <PermissionsProvider permissions={[]} isSuperuser>
        <PermissionGate permissions={['admin.manage']} mode="all">
          <div data-testid="admin">Admin panel</div>
        </PermissionGate>
      </PermissionsProvider>,
    );

    expect(container.querySelector('[data-testid="admin"]')?.textContent).toBe('Admin panel');
    unmount();
  });

  it('renders loadingFallback while ready is false', () => {
    const { container, unmount } = renderIntoDom(
      <PermissionsProvider permissions={['users.view']} ready={false} isSuperuser>
        <PermissionGate
          permissions={['users.view']}
          loadingFallback={<div data-testid="loading">Loading...</div>}
          fallback={<div data-testid="denied">Denied</div>}
        >
          <div data-testid="content">Visible</div>
        </PermissionGate>
      </PermissionsProvider>,
    );

    expect(container.querySelector('[data-testid="loading"]')?.textContent).toBe('Loading...');
    expect(container.querySelector('[data-testid="content"]')).toBeNull();
    unmount();
  });

  it('allows empty required permissions unconditionally', () => {
    const { container, unmount } = renderIntoDom(
      <PermissionsProvider permissions={[]} ready={false}>
        <PermissionProbe required={[]} />
      </PermissionsProvider>,
    );

    expect(container.querySelector('[data-testid="probe"]')?.textContent).toBe('allowed');
    unmount();
  });
});
