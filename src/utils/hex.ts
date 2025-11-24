// 普通字符串 -> 0x 开头的十六进制
export function encodeToHex(str: string): `0x${string}` {
  const hex = Array.from(str)
    .map((ch) => ch.charCodeAt(0).toString(16).padStart(2, "0"))
    .join("");
  return `0x${hex}`;
}

// 0x 开头十六进制 -> 普通字符串
export function decodeFromHex(hex: string): string {
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  let result = "";
  for (let i = 0; i < clean.length; i += 2) {
    const code = parseInt(clean.slice(i, i + 2), 16);
    if (!Number.isNaN(code)) {
      result += String.fromCharCode(code);
    }
  }
  return result;
}
