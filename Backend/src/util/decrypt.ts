import { createDecipheriv } from 'crypto';

const algorithm = 'aes-256-cbc';
const key = Buffer.from(process.env.SECRET_KEY!, 'hex');

export const decrypt = (data: Buffer): string => {
    const iv = data.subarray(0, 16);
    const encryptedText = data.subarray(16);

    const decipher = createDecipheriv(algorithm, key, iv); 

    const decrypted = Buffer.concat([
        decipher.update(encryptedText),
        decipher.final()
    ]);

    return decrypted.toString('utf8');
};