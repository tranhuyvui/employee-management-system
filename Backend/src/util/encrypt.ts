import crypto from 'crypto';

const algorithm = 'aes-256-cbc';

const key = Buffer.from(process.env.SECRET_KEY!, 'hex');

export const encrypt = (plainText: string): Buffer => {
    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(algorithm, key, iv);

    const encrypted = Buffer.concat([
        cipher.update(plainText, 'utf8'),
        cipher.final()
    ]);

    return Buffer.concat([iv, encrypted]);
};