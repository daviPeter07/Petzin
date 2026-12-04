import type { z } from 'zod';
import type { loginFormSchema, registerFormSchema } from './schemas';

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;

export type MascotMood = 'idle' | 'watching' | 'hiding' | 'peeking' | 'sad';
