import CryptoJS from "crypto-js";
import forge from "node-forge";

const publicKey =
  "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCKpR5BoLxJzhcrlyA2vPJ34/hJFyiMbA4rizOdX6gmqUc9GCc8ydY+Np4aXZfWTJV7xDY0JLPnaYadzxd148TUTLjGZ5eRqb8abJ5FKFtn+bMOQxGFmlHfZm2WepU94B6eJJGmagvxmpJDK3im3zDa2g7MVtEsunVcOwwU+asv1wIDAQAB";

export function decryptCommonData(cipher) {
  let aesKey = decryptWithRSAPublicKey(cipher.nonce, publicKey);
  let data = decryptWithAES(cipher.data, aesKey);
  return JSON.parse(data);
}

// RSA 公钥解密函数（用于解密私钥加密的数据）
function decryptWithRSAPublicKey(ciphertext, publicKeyBase64) {
  try {
    // 将 Base64 公钥转换为 PEM 格式
    const pemPublicKey = `-----BEGIN PUBLIC KEY-----\n${publicKeyBase64}\n-----END PUBLIC KEY-----`;
    
    // 解析公钥
    const publicKey = forge.pki.publicKeyFromPem(pemPublicKey);
    
    // Base64 解码密文
    const encryptedBytes = forge.util.decode64(ciphertext);
    
    // 获取公钥参数
    const n = publicKey.n;
    const e = publicKey.e;
    
    // 将密文转换为 BigInteger
    const c = new forge.jsbn.BigInteger(forge.util.bytesToHex(encryptedBytes), 16);
    
    // 执行 RSA 公钥运算: m = c^e mod n
    const m = c.modPow(e, n);
    
    // 转换为十六进制
    let decryptedHex = m.toString(16);
    
    // 补齐到密钥长度
    const keyByteLength = Math.ceil(n.bitLength() / 8);
    const expectedLength = keyByteLength * 2;
    while (decryptedHex.length < expectedLength) {
      decryptedHex = '0' + decryptedHex;
    }
    
    // 转换为字节
    const decryptedBytes = forge.util.hexToBytes(decryptedHex);
    
    // 移除 PKCS#1 v1.5 填充
    // 格式: 0x00 0x01 [0xFF填充] 0x00 [数据]
    // 或: 0x00 0x02 [随机非零字节] 0x00 [数据]
    
    let i = 0;
    
    // 跳过第一个 0x00
    if (decryptedBytes.charCodeAt(i) === 0x00) {
      i++;
    }
    
    // 跳过填充类型 (0x01 或 0x02)
    i++;
    
    // 找到分隔符 0x00
    while (i < decryptedBytes.length && decryptedBytes.charCodeAt(i) !== 0x00) {
      i++;
    }
    
    // 跳过分隔符，获取实际数据
    i++;
    const result = decryptedBytes.substring(i);
    
    console.log("RSA 公钥解密成功");
    
    return result;
  } catch (error) {
    console.error("RSA 公钥解密失败:", error);
    throw error;
  }
}

// AES 解密函数
function decryptWithAES(ciphertext, key) {
  // 将密钥转换为 WordArray
  const keyBytes = CryptoJS.enc.Utf8.parse(key);

  // 明确指定解密参数
  const bytes = CryptoJS.AES.decrypt(ciphertext, keyBytes, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
    // 不使用盐值和 IV
  });

  return bytes.toString(CryptoJS.enc.Utf8);
}
