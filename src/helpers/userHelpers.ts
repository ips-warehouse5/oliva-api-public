import { comparePassword } from './common';

export const validateUserPassword = async (
    user: any,
    password: string
): Promise<boolean> => {
    try {
        if (!user || !user.password) {
            return false;
        }

        // Use the comparePassword helper to check the password
        const isValid = await comparePassword(password, user.password);
        return isValid;
    } catch (error) {
        console.error('Error validating user password:', error);
        return false;
    }
};