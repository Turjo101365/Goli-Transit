import { env } from '../config/env.js';
import { adminRepository } from '../repositories/admin.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

export const MIN_ADMIN_PASSWORD_LENGTH = 12;

/**
 * Creates the admin named by ADMIN_EMAIL / ADMIN_PASSWORD, or brings the existing account in line
 * with them, so the password can be changed by changing the setting. Does nothing when they are
 * not set. Returns what it did: 'skipped', 'created', 'updated' or 'unchanged'.
 */
export async function ensureConfiguredAdmin({
	email = env.ADMIN_EMAIL,
	password = env.ADMIN_PASSWORD,
	name = env.ADMIN_NAME
} = {}) {
	if (!email || !password) {
		return 'skipped';
	}

	if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
		console.warn(`ADMIN_PASSWORD is shorter than ${MIN_ADMIN_PASSWORD_LENGTH} characters: admin account left unchanged.`);
		return 'skipped';
	}

	const existing = await userRepository.findByEmail(email);
	if (!existing) {
		await adminRepository.createAdminUser({ name, email, role: 'admin', passwordHash: hashPassword(password), status: 'active' });
		return 'created';
	}

	const samePassword = verifyPassword(password, existing.passwordHash);
	if (samePassword && existing.role === 'admin' && existing.status === 'active') {
		return 'unchanged';
	}

	await adminRepository.updateUser(existing.id, { role: 'admin', status: 'active' });
	if (!samePassword) {
		await userRepository.updatePassword(existing.id, hashPassword(password));
	}
	return 'updated';
}
