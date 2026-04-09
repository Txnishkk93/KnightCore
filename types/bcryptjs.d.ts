declare module 'bcryptjs' {
  interface HashOptions {
    readonly salt?: string | number;
  }

  export function genSaltSync(rounds?: number): string;
  export function genSalt(rounds?: number): Promise<string>;
  export function hashSync(data: string, salt: string | number): string;
  export function hash(data: string, salt: string | number): Promise<string>;
  export function compareSync(data: string, encrypted: string): boolean;
  export function compare(data: string, encrypted: string): Promise<boolean>;
  export function getSalt(hash: string): string;
  export function hashSync(data: string, salt: string | number, callback: (err: Error, encrypted: string) => void): void;
  export function hash(data: string, salt: string | number, callback: (err: Error, encrypted: string) => void): void;
  export function compareSync(data: string, encrypted: string, callback: (err: Error, same: boolean) => void): void;
  export function compare(data: string, encrypted: string, callback: (err: Error, same: boolean) => void): void;
  export default {
    genSaltSync,
    genSalt,
    hashSync,
    hash,
    compareSync,
    compare,
    getSalt,
  };
}
