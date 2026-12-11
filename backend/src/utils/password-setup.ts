import * as crypto from "crypto";
import { getRepository } from "../config/database";
import { User } from "../entities/user.entity";

/**
 * Generates a 72-hour one-time password-setup token for an approved vendor user
 * and returns the activation URL pointing to /auth/reset-password?mode=setup.
 */
export async function issueVendorPasswordSetupUrl(
  user: User
): Promise<string> {
  const setupToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

  const userRepository = getRepository(User);
  user.passwordResetToken = setupToken;
  user.passwordResetExpires = expiresAt;
  await userRepository.save(user);

  const frontendUrl = (
    process.env.FRONTEND_URL || "https://www.texaflowtextile.in"
  ).replace(/\/+$/, "");

  return `${frontendUrl}/auth/reset-password?token=${setupToken}&email=${encodeURIComponent(
    user.email
  )}&mode=setup`;
}
