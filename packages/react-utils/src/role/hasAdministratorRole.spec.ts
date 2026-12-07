import hasAdministratorRole from './hasAdministratorRole';

describe('hasAdministratorRole', () => {
  it('is true only when the administrator role name matches exactly', () => {
    expect(hasAdministratorRole([{ name: 'Editor' }, { name: 'Administrador' }])).toBe(true);
    expect(hasAdministratorRole([{ name: 'Editor' }])).toBe(false);
    expect(hasAdministratorRole([{ name: 'administrador' }])).toBe(false);
    expect(hasAdministratorRole([])).toBe(false);
    expect(hasAdministratorRole(undefined)).toBe(false);
  });

  it('supports a custom administrator role name', () => {
    expect(hasAdministratorRole([{ name: 'Admin' }], 'Admin')).toBe(true);
    expect(hasAdministratorRole([{ name: 'Administrador' }], 'Admin')).toBe(false);
  });
});
