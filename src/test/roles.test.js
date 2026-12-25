import { describe, it, expect } from 'vitest';
import { ROLES, isBootstrapAdmin, isStaffRole, isAdminUser } from '../services/firebase';

describe('Firebase Rol ve Yetkilendirme Kuralları', () => {
  it('casska@asnus.com bootstrap admin olarak tanınır (büyük/küçük harf duyarsız)', () => {
    expect(isBootstrapAdmin({ email: 'casska@asnus.com' })).toBe(true);
    expect(isBootstrapAdmin({ email: 'CASSKA@ASNUS.COM' })).toBe(true);
    expect(isBootstrapAdmin({ email: 'uye@ornek.com' })).toBe(false);
    expect(isBootstrapAdmin(null)).toBe(false);
  });

  it('isStaffRole sadece admin ve moderator rollerine izin verir', () => {
    expect(isStaffRole(ROLES.ADMIN)).toBe(true);
    expect(isStaffRole(ROLES.MODERATOR)).toBe(true);
    expect(isStaffRole(ROLES.MEMBER)).toBe(false);
    expect(isStaffRole(undefined)).toBe(false);
  });

  it('isAdminUser kullanıcı profil rolüne göre doğru yetki döndürür', () => {
    expect(isAdminUser({ email: 'mod@test.com' }, { role: ROLES.MODERATOR })).toBe(true);
    expect(isAdminUser({ email: 'member@test.com' }, { role: ROLES.MEMBER })).toBe(false);
    expect(isAdminUser({ email: 'casska@asnus.com' }, null)).toBe(true);
  });
});
