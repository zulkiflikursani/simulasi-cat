-- Kolom purpose memisahkan OTP verifikasi email, peralihan perangkat, dan reset password.
ALTER TABLE `OtpCode` ADD COLUMN `purpose` VARCHAR(191) NOT NULL DEFAULT 'EMAIL_VERIFY';

CREATE INDEX `OtpCode_purpose_idx` ON `OtpCode`(`purpose`);
