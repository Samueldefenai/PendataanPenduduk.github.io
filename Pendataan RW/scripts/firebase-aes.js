(function (global) {
  const AES_SECRET_KEY = CryptoJS.enc.Utf8.parse("SIDARWA-2025-!@#-KunciRahasia-256BitKey");
  const AES_IV = CryptoJS.enc.Utf8.parse("SIDARWA-IV-2025!!"); 

  function isProbablyCiphertext(str) {
    if (typeof str !== "string") return false;
    return str.startsWith("U2FsdGVk") || /^[A-Za-z0-9+/=]{32,}$/.test(str);
  }

  function tryDecryptField(value) {
    if (typeof value !== "string") return value;
    if (isProbablyCiphertext(value)) {
      try {
        const decrypted = CryptoJS.AES.decrypt(value, AES_SECRET_KEY, {
          iv: AES_IV,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        }).toString(CryptoJS.enc.Utf8);
        return decrypted || value;
      } catch (e) {
        console.error("Decrypt error:", e);
        return value;
      }
    }
    return value;
  }

  function decryptObject(obj) {
    const out = {};
    for (let key in obj) {
      out[key] = tryDecryptField(obj[key]);
    }
    return out;
  }

  function encryptField(value) {
    if (typeof value !== "string") value = String(value || "");
    const encrypted = CryptoJS.AES.encrypt(value, AES_SECRET_KEY, {
      iv: AES_IV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    }).toString();
    return encrypted;
  }

  function encryptObject(obj) {
    const out = {};
    for (let key in obj) {
      out[key] = encryptField(obj[key]);
    }
    return out;
  }

  global.FirebaseAES = {
    AES_SECRET_KEY,
    AES_IV,
    encryptField,
    decryptField: tryDecryptField,
    decryptObject,
    encryptObject
  };
})(window);
