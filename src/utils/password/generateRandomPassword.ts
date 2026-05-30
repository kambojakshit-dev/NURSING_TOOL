export function generateStrongPassword(length = 8): string {
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";

  const allChars = lower + numbers;

  const password: string[] = [];

  for (let i = 0; i < length; i++) {
    password.push(
      allChars[Math.floor(Math.random() * allChars.length)]
    );
  }

  return password.join("");
}