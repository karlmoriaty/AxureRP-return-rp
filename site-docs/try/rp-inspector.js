var ReturnRpInspector = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // node_modules/base64-js/index.js
  var require_base64_js = __commonJS({
    "node_modules/base64-js/index.js"(exports) {
      "use strict";
      init_prelude();
      exports.byteLength = byteLength;
      exports.toByteArray = toByteArray;
      exports.fromByteArray = fromByteArray;
      var lookup = [];
      var revLookup = [];
      var Arr = typeof Uint8Array !== "undefined" ? Uint8Array : Array;
      var code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      for (i = 0, len = code.length; i < len; ++i) {
        lookup[i] = code[i];
        revLookup[code.charCodeAt(i)] = i;
      }
      var i;
      var len;
      revLookup["-".charCodeAt(0)] = 62;
      revLookup["_".charCodeAt(0)] = 63;
      function getLens(b64) {
        var len2 = b64.length;
        if (len2 % 4 > 0) {
          throw new Error("Invalid string. Length must be a multiple of 4");
        }
        var validLen = b64.indexOf("=");
        if (validLen === -1) validLen = len2;
        var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
        return [validLen, placeHoldersLen];
      }
      function byteLength(b64) {
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function _byteLength(b64, validLen, placeHoldersLen) {
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function toByteArray(b64) {
        var tmp;
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));
        var curByte = 0;
        var len2 = placeHoldersLen > 0 ? validLen - 4 : validLen;
        var i2;
        for (i2 = 0; i2 < len2; i2 += 4) {
          tmp = revLookup[b64.charCodeAt(i2)] << 18 | revLookup[b64.charCodeAt(i2 + 1)] << 12 | revLookup[b64.charCodeAt(i2 + 2)] << 6 | revLookup[b64.charCodeAt(i2 + 3)];
          arr[curByte++] = tmp >> 16 & 255;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 2) {
          tmp = revLookup[b64.charCodeAt(i2)] << 2 | revLookup[b64.charCodeAt(i2 + 1)] >> 4;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 1) {
          tmp = revLookup[b64.charCodeAt(i2)] << 10 | revLookup[b64.charCodeAt(i2 + 1)] << 4 | revLookup[b64.charCodeAt(i2 + 2)] >> 2;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        return arr;
      }
      function tripletToBase64(num) {
        return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
      }
      function encodeChunk(uint8, start, end) {
        var tmp;
        var output = [];
        for (var i2 = start; i2 < end; i2 += 3) {
          tmp = (uint8[i2] << 16 & 16711680) + (uint8[i2 + 1] << 8 & 65280) + (uint8[i2 + 2] & 255);
          output.push(tripletToBase64(tmp));
        }
        return output.join("");
      }
      function fromByteArray(uint8) {
        var tmp;
        var len2 = uint8.length;
        var extraBytes = len2 % 3;
        var parts = [];
        var maxChunkLength = 16383;
        for (var i2 = 0, len22 = len2 - extraBytes; i2 < len22; i2 += maxChunkLength) {
          parts.push(encodeChunk(uint8, i2, i2 + maxChunkLength > len22 ? len22 : i2 + maxChunkLength));
        }
        if (extraBytes === 1) {
          tmp = uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
          );
        } else if (extraBytes === 2) {
          tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
          );
        }
        return parts.join("");
      }
    }
  });

  // node_modules/ieee754/index.js
  var require_ieee754 = __commonJS({
    "node_modules/ieee754/index.js"(exports) {
      init_prelude();
      exports.read = function(buffer, offset, isLE, mLen, nBytes) {
        var e, m;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var nBits = -7;
        var i = isLE ? nBytes - 1 : 0;
        var d = isLE ? -1 : 1;
        var s = buffer[offset + i];
        i += d;
        e = s & (1 << -nBits) - 1;
        s >>= -nBits;
        nBits += eLen;
        for (; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        m = e & (1 << -nBits) - 1;
        e >>= -nBits;
        nBits += mLen;
        for (; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        if (e === 0) {
          e = 1 - eBias;
        } else if (e === eMax) {
          return m ? NaN : (s ? -1 : 1) * Infinity;
        } else {
          m = m + Math.pow(2, mLen);
          e = e - eBias;
        }
        return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
      };
      exports.write = function(buffer, value, offset, isLE, mLen, nBytes) {
        var e, m, c;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
        var i = isLE ? 0 : nBytes - 1;
        var d = isLE ? 1 : -1;
        var s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
        value = Math.abs(value);
        if (isNaN(value) || value === Infinity) {
          m = isNaN(value) ? 1 : 0;
          e = eMax;
        } else {
          e = Math.floor(Math.log(value) / Math.LN2);
          if (value * (c = Math.pow(2, -e)) < 1) {
            e--;
            c *= 2;
          }
          if (e + eBias >= 1) {
            value += rt / c;
          } else {
            value += rt * Math.pow(2, 1 - eBias);
          }
          if (value * c >= 2) {
            e++;
            c /= 2;
          }
          if (e + eBias >= eMax) {
            m = 0;
            e = eMax;
          } else if (e + eBias >= 1) {
            m = (value * c - 1) * Math.pow(2, mLen);
            e = e + eBias;
          } else {
            m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
            e = 0;
          }
        }
        for (; mLen >= 8; buffer[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
        }
        e = e << mLen | m;
        eLen += mLen;
        for (; eLen > 0; buffer[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
        }
        buffer[offset + i - d] |= s * 128;
      };
    }
  });

  // node_modules/buffer/index.js
  var require_buffer = __commonJS({
    "node_modules/buffer/index.js"(exports) {
      "use strict";
      init_prelude();
      var base64 = require_base64_js();
      var ieee754 = require_ieee754();
      var customInspectSymbol = typeof Symbol === "function" && typeof Symbol["for"] === "function" ? Symbol["for"]("nodejs.util.inspect.custom") : null;
      exports.Buffer = Buffer5;
      exports.SlowBuffer = SlowBuffer;
      exports.INSPECT_MAX_BYTES = 50;
      var K_MAX_LENGTH = 2147483647;
      exports.kMaxLength = K_MAX_LENGTH;
      Buffer5.TYPED_ARRAY_SUPPORT = typedArraySupport();
      if (!Buffer5.TYPED_ARRAY_SUPPORT && typeof console !== "undefined" && typeof console.error === "function") {
        console.error(
          "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support."
        );
      }
      function typedArraySupport() {
        try {
          const arr = new Uint8Array(1);
          const proto = { foo: function() {
            return 42;
          } };
          Object.setPrototypeOf(proto, Uint8Array.prototype);
          Object.setPrototypeOf(arr, proto);
          return arr.foo() === 42;
        } catch (e) {
          return false;
        }
      }
      Object.defineProperty(Buffer5.prototype, "parent", {
        enumerable: true,
        get: function() {
          if (!Buffer5.isBuffer(this)) return void 0;
          return this.buffer;
        }
      });
      Object.defineProperty(Buffer5.prototype, "offset", {
        enumerable: true,
        get: function() {
          if (!Buffer5.isBuffer(this)) return void 0;
          return this.byteOffset;
        }
      });
      function createBuffer(length) {
        if (length > K_MAX_LENGTH) {
          throw new RangeError('The value "' + length + '" is invalid for option "size"');
        }
        const buf = new Uint8Array(length);
        Object.setPrototypeOf(buf, Buffer5.prototype);
        return buf;
      }
      function Buffer5(arg, encodingOrOffset, length) {
        if (typeof arg === "number") {
          if (typeof encodingOrOffset === "string") {
            throw new TypeError(
              'The "string" argument must be of type string. Received type number'
            );
          }
          return allocUnsafe(arg);
        }
        return from(arg, encodingOrOffset, length);
      }
      Buffer5.poolSize = 8192;
      function from(value, encodingOrOffset, length) {
        if (typeof value === "string") {
          return fromString(value, encodingOrOffset);
        }
        if (ArrayBuffer.isView(value)) {
          return fromArrayView(value);
        }
        if (value == null) {
          throw new TypeError(
            "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
          );
        }
        if (isInstance(value, ArrayBuffer) || value && isInstance(value.buffer, ArrayBuffer)) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof SharedArrayBuffer !== "undefined" && (isInstance(value, SharedArrayBuffer) || value && isInstance(value.buffer, SharedArrayBuffer))) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof value === "number") {
          throw new TypeError(
            'The "value" argument must not be of type number. Received type number'
          );
        }
        const valueOf = value.valueOf && value.valueOf();
        if (valueOf != null && valueOf !== value) {
          return Buffer5.from(valueOf, encodingOrOffset, length);
        }
        const b = fromObject(value);
        if (b) return b;
        if (typeof Symbol !== "undefined" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] === "function") {
          return Buffer5.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
        }
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      }
      Buffer5.from = function(value, encodingOrOffset, length) {
        return from(value, encodingOrOffset, length);
      };
      Object.setPrototypeOf(Buffer5.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(Buffer5, Uint8Array);
      function assertSize(size) {
        if (typeof size !== "number") {
          throw new TypeError('"size" argument must be of type number');
        } else if (size < 0) {
          throw new RangeError('The value "' + size + '" is invalid for option "size"');
        }
      }
      function alloc(size, fill, encoding) {
        assertSize(size);
        if (size <= 0) {
          return createBuffer(size);
        }
        if (fill !== void 0) {
          return typeof encoding === "string" ? createBuffer(size).fill(fill, encoding) : createBuffer(size).fill(fill);
        }
        return createBuffer(size);
      }
      Buffer5.alloc = function(size, fill, encoding) {
        return alloc(size, fill, encoding);
      };
      function allocUnsafe(size) {
        assertSize(size);
        return createBuffer(size < 0 ? 0 : checked(size) | 0);
      }
      Buffer5.allocUnsafe = function(size) {
        return allocUnsafe(size);
      };
      Buffer5.allocUnsafeSlow = function(size) {
        return allocUnsafe(size);
      };
      function fromString(string, encoding) {
        if (typeof encoding !== "string" || encoding === "") {
          encoding = "utf8";
        }
        if (!Buffer5.isEncoding(encoding)) {
          throw new TypeError("Unknown encoding: " + encoding);
        }
        const length = byteLength(string, encoding) | 0;
        let buf = createBuffer(length);
        const actual = buf.write(string, encoding);
        if (actual !== length) {
          buf = buf.slice(0, actual);
        }
        return buf;
      }
      function fromArrayLike(array) {
        const length = array.length < 0 ? 0 : checked(array.length) | 0;
        const buf = createBuffer(length);
        for (let i = 0; i < length; i += 1) {
          buf[i] = array[i] & 255;
        }
        return buf;
      }
      function fromArrayView(arrayView) {
        if (isInstance(arrayView, Uint8Array)) {
          const copy = new Uint8Array(arrayView);
          return fromArrayBuffer(copy.buffer, copy.byteOffset, copy.byteLength);
        }
        return fromArrayLike(arrayView);
      }
      function fromArrayBuffer(array, byteOffset, length) {
        if (byteOffset < 0 || array.byteLength < byteOffset) {
          throw new RangeError('"offset" is outside of buffer bounds');
        }
        if (array.byteLength < byteOffset + (length || 0)) {
          throw new RangeError('"length" is outside of buffer bounds');
        }
        let buf;
        if (byteOffset === void 0 && length === void 0) {
          buf = new Uint8Array(array);
        } else if (length === void 0) {
          buf = new Uint8Array(array, byteOffset);
        } else {
          buf = new Uint8Array(array, byteOffset, length);
        }
        Object.setPrototypeOf(buf, Buffer5.prototype);
        return buf;
      }
      function fromObject(obj) {
        if (Buffer5.isBuffer(obj)) {
          const len = checked(obj.length) | 0;
          const buf = createBuffer(len);
          if (buf.length === 0) {
            return buf;
          }
          obj.copy(buf, 0, 0, len);
          return buf;
        }
        if (obj.length !== void 0) {
          if (typeof obj.length !== "number" || numberIsNaN(obj.length)) {
            return createBuffer(0);
          }
          return fromArrayLike(obj);
        }
        if (obj.type === "Buffer" && Array.isArray(obj.data)) {
          return fromArrayLike(obj.data);
        }
      }
      function checked(length) {
        if (length >= K_MAX_LENGTH) {
          throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + K_MAX_LENGTH.toString(16) + " bytes");
        }
        return length | 0;
      }
      function SlowBuffer(length) {
        if (+length != length) {
          length = 0;
        }
        return Buffer5.alloc(+length);
      }
      Buffer5.isBuffer = function isBuffer(b) {
        return b != null && b._isBuffer === true && b !== Buffer5.prototype;
      };
      Buffer5.compare = function compare(a, b) {
        if (isInstance(a, Uint8Array)) a = Buffer5.from(a, a.offset, a.byteLength);
        if (isInstance(b, Uint8Array)) b = Buffer5.from(b, b.offset, b.byteLength);
        if (!Buffer5.isBuffer(a) || !Buffer5.isBuffer(b)) {
          throw new TypeError(
            'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array'
          );
        }
        if (a === b) return 0;
        let x = a.length;
        let y = b.length;
        for (let i = 0, len = Math.min(x, y); i < len; ++i) {
          if (a[i] !== b[i]) {
            x = a[i];
            y = b[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      Buffer5.isEncoding = function isEncoding(encoding) {
        switch (String(encoding).toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "latin1":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return true;
          default:
            return false;
        }
      };
      Buffer5.concat = function concat(list, length) {
        if (!Array.isArray(list)) {
          throw new TypeError('"list" argument must be an Array of Buffers');
        }
        if (list.length === 0) {
          return Buffer5.alloc(0);
        }
        let i;
        if (length === void 0) {
          length = 0;
          for (i = 0; i < list.length; ++i) {
            length += list[i].length;
          }
        }
        const buffer = Buffer5.allocUnsafe(length);
        let pos = 0;
        for (i = 0; i < list.length; ++i) {
          let buf = list[i];
          if (isInstance(buf, Uint8Array)) {
            if (pos + buf.length > buffer.length) {
              if (!Buffer5.isBuffer(buf)) buf = Buffer5.from(buf);
              buf.copy(buffer, pos);
            } else {
              Uint8Array.prototype.set.call(
                buffer,
                buf,
                pos
              );
            }
          } else if (!Buffer5.isBuffer(buf)) {
            throw new TypeError('"list" argument must be an Array of Buffers');
          } else {
            buf.copy(buffer, pos);
          }
          pos += buf.length;
        }
        return buffer;
      };
      function byteLength(string, encoding) {
        if (Buffer5.isBuffer(string)) {
          return string.length;
        }
        if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) {
          return string.byteLength;
        }
        if (typeof string !== "string") {
          throw new TypeError(
            'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string
          );
        }
        const len = string.length;
        const mustMatch = arguments.length > 2 && arguments[2] === true;
        if (!mustMatch && len === 0) return 0;
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "ascii":
            case "latin1":
            case "binary":
              return len;
            case "utf8":
            case "utf-8":
              return utf8ToBytes(string).length;
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return len * 2;
            case "hex":
              return len >>> 1;
            case "base64":
              return base64ToBytes(string).length;
            default:
              if (loweredCase) {
                return mustMatch ? -1 : utf8ToBytes(string).length;
              }
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer5.byteLength = byteLength;
      function slowToString(encoding, start, end) {
        let loweredCase = false;
        if (start === void 0 || start < 0) {
          start = 0;
        }
        if (start > this.length) {
          return "";
        }
        if (end === void 0 || end > this.length) {
          end = this.length;
        }
        if (end <= 0) {
          return "";
        }
        end >>>= 0;
        start >>>= 0;
        if (end <= start) {
          return "";
        }
        if (!encoding) encoding = "utf8";
        while (true) {
          switch (encoding) {
            case "hex":
              return hexSlice(this, start, end);
            case "utf8":
            case "utf-8":
              return utf8Slice(this, start, end);
            case "ascii":
              return asciiSlice(this, start, end);
            case "latin1":
            case "binary":
              return latin1Slice(this, start, end);
            case "base64":
              return base64Slice(this, start, end);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return utf16leSlice(this, start, end);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = (encoding + "").toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer5.prototype._isBuffer = true;
      function swap(b, n, m) {
        const i = b[n];
        b[n] = b[m];
        b[m] = i;
      }
      Buffer5.prototype.swap16 = function swap16() {
        const len = this.length;
        if (len % 2 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 16-bits");
        }
        for (let i = 0; i < len; i += 2) {
          swap(this, i, i + 1);
        }
        return this;
      };
      Buffer5.prototype.swap32 = function swap32() {
        const len = this.length;
        if (len % 4 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 32-bits");
        }
        for (let i = 0; i < len; i += 4) {
          swap(this, i, i + 3);
          swap(this, i + 1, i + 2);
        }
        return this;
      };
      Buffer5.prototype.swap64 = function swap64() {
        const len = this.length;
        if (len % 8 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 64-bits");
        }
        for (let i = 0; i < len; i += 8) {
          swap(this, i, i + 7);
          swap(this, i + 1, i + 6);
          swap(this, i + 2, i + 5);
          swap(this, i + 3, i + 4);
        }
        return this;
      };
      Buffer5.prototype.toString = function toString2() {
        const length = this.length;
        if (length === 0) return "";
        if (arguments.length === 0) return utf8Slice(this, 0, length);
        return slowToString.apply(this, arguments);
      };
      Buffer5.prototype.toLocaleString = Buffer5.prototype.toString;
      Buffer5.prototype.equals = function equals(b) {
        if (!Buffer5.isBuffer(b)) throw new TypeError("Argument must be a Buffer");
        if (this === b) return true;
        return Buffer5.compare(this, b) === 0;
      };
      Buffer5.prototype.inspect = function inspect() {
        let str = "";
        const max = exports.INSPECT_MAX_BYTES;
        str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim();
        if (this.length > max) str += " ... ";
        return "<Buffer " + str + ">";
      };
      if (customInspectSymbol) {
        Buffer5.prototype[customInspectSymbol] = Buffer5.prototype.inspect;
      }
      Buffer5.prototype.compare = function compare(target, start, end, thisStart, thisEnd) {
        if (isInstance(target, Uint8Array)) {
          target = Buffer5.from(target, target.offset, target.byteLength);
        }
        if (!Buffer5.isBuffer(target)) {
          throw new TypeError(
            'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target
          );
        }
        if (start === void 0) {
          start = 0;
        }
        if (end === void 0) {
          end = target ? target.length : 0;
        }
        if (thisStart === void 0) {
          thisStart = 0;
        }
        if (thisEnd === void 0) {
          thisEnd = this.length;
        }
        if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length) {
          throw new RangeError("out of range index");
        }
        if (thisStart >= thisEnd && start >= end) {
          return 0;
        }
        if (thisStart >= thisEnd) {
          return -1;
        }
        if (start >= end) {
          return 1;
        }
        start >>>= 0;
        end >>>= 0;
        thisStart >>>= 0;
        thisEnd >>>= 0;
        if (this === target) return 0;
        let x = thisEnd - thisStart;
        let y = end - start;
        const len = Math.min(x, y);
        const thisCopy = this.slice(thisStart, thisEnd);
        const targetCopy = target.slice(start, end);
        for (let i = 0; i < len; ++i) {
          if (thisCopy[i] !== targetCopy[i]) {
            x = thisCopy[i];
            y = targetCopy[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
        if (buffer.length === 0) return -1;
        if (typeof byteOffset === "string") {
          encoding = byteOffset;
          byteOffset = 0;
        } else if (byteOffset > 2147483647) {
          byteOffset = 2147483647;
        } else if (byteOffset < -2147483648) {
          byteOffset = -2147483648;
        }
        byteOffset = +byteOffset;
        if (numberIsNaN(byteOffset)) {
          byteOffset = dir ? 0 : buffer.length - 1;
        }
        if (byteOffset < 0) byteOffset = buffer.length + byteOffset;
        if (byteOffset >= buffer.length) {
          if (dir) return -1;
          else byteOffset = buffer.length - 1;
        } else if (byteOffset < 0) {
          if (dir) byteOffset = 0;
          else return -1;
        }
        if (typeof val === "string") {
          val = Buffer5.from(val, encoding);
        }
        if (Buffer5.isBuffer(val)) {
          if (val.length === 0) {
            return -1;
          }
          return arrayIndexOf(buffer, val, byteOffset, encoding, dir);
        } else if (typeof val === "number") {
          val = val & 255;
          if (typeof Uint8Array.prototype.indexOf === "function") {
            if (dir) {
              return Uint8Array.prototype.indexOf.call(buffer, val, byteOffset);
            } else {
              return Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset);
            }
          }
          return arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
        }
        throw new TypeError("val must be string, number or Buffer");
      }
      function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
        let indexSize = 1;
        let arrLength = arr.length;
        let valLength = val.length;
        if (encoding !== void 0) {
          encoding = String(encoding).toLowerCase();
          if (encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le") {
            if (arr.length < 2 || val.length < 2) {
              return -1;
            }
            indexSize = 2;
            arrLength /= 2;
            valLength /= 2;
            byteOffset /= 2;
          }
        }
        function read(buf, i2) {
          if (indexSize === 1) {
            return buf[i2];
          } else {
            return buf.readUInt16BE(i2 * indexSize);
          }
        }
        let i;
        if (dir) {
          let foundIndex = -1;
          for (i = byteOffset; i < arrLength; i++) {
            if (read(arr, i) === read(val, foundIndex === -1 ? 0 : i - foundIndex)) {
              if (foundIndex === -1) foundIndex = i;
              if (i - foundIndex + 1 === valLength) return foundIndex * indexSize;
            } else {
              if (foundIndex !== -1) i -= i - foundIndex;
              foundIndex = -1;
            }
          }
        } else {
          if (byteOffset + valLength > arrLength) byteOffset = arrLength - valLength;
          for (i = byteOffset; i >= 0; i--) {
            let found = true;
            for (let j = 0; j < valLength; j++) {
              if (read(arr, i + j) !== read(val, j)) {
                found = false;
                break;
              }
            }
            if (found) return i;
          }
        }
        return -1;
      }
      Buffer5.prototype.includes = function includes(val, byteOffset, encoding) {
        return this.indexOf(val, byteOffset, encoding) !== -1;
      };
      Buffer5.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
      };
      Buffer5.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
      };
      function hexWrite(buf, string, offset, length) {
        offset = Number(offset) || 0;
        const remaining = buf.length - offset;
        if (!length) {
          length = remaining;
        } else {
          length = Number(length);
          if (length > remaining) {
            length = remaining;
          }
        }
        const strLen = string.length;
        if (length > strLen / 2) {
          length = strLen / 2;
        }
        let i;
        for (i = 0; i < length; ++i) {
          const parsed = parseInt(string.substr(i * 2, 2), 16);
          if (numberIsNaN(parsed)) return i;
          buf[offset + i] = parsed;
        }
        return i;
      }
      function utf8Write(buf, string, offset, length) {
        return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
      }
      function asciiWrite(buf, string, offset, length) {
        return blitBuffer(asciiToBytes(string), buf, offset, length);
      }
      function base64Write(buf, string, offset, length) {
        return blitBuffer(base64ToBytes(string), buf, offset, length);
      }
      function ucs2Write(buf, string, offset, length) {
        return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
      }
      Buffer5.prototype.write = function write(string, offset, length, encoding) {
        if (offset === void 0) {
          encoding = "utf8";
          length = this.length;
          offset = 0;
        } else if (length === void 0 && typeof offset === "string") {
          encoding = offset;
          length = this.length;
          offset = 0;
        } else if (isFinite(offset)) {
          offset = offset >>> 0;
          if (isFinite(length)) {
            length = length >>> 0;
            if (encoding === void 0) encoding = "utf8";
          } else {
            encoding = length;
            length = void 0;
          }
        } else {
          throw new Error(
            "Buffer.write(string, encoding, offset[, length]) is no longer supported"
          );
        }
        const remaining = this.length - offset;
        if (length === void 0 || length > remaining) length = remaining;
        if (string.length > 0 && (length < 0 || offset < 0) || offset > this.length) {
          throw new RangeError("Attempt to write outside buffer bounds");
        }
        if (!encoding) encoding = "utf8";
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "hex":
              return hexWrite(this, string, offset, length);
            case "utf8":
            case "utf-8":
              return utf8Write(this, string, offset, length);
            case "ascii":
            case "latin1":
            case "binary":
              return asciiWrite(this, string, offset, length);
            case "base64":
              return base64Write(this, string, offset, length);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return ucs2Write(this, string, offset, length);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      };
      Buffer5.prototype.toJSON = function toJSON() {
        return {
          type: "Buffer",
          data: Array.prototype.slice.call(this._arr || this, 0)
        };
      };
      function base64Slice(buf, start, end) {
        if (start === 0 && end === buf.length) {
          return base64.fromByteArray(buf);
        } else {
          return base64.fromByteArray(buf.slice(start, end));
        }
      }
      function utf8Slice(buf, start, end) {
        end = Math.min(buf.length, end);
        const res = [];
        let i = start;
        while (i < end) {
          const firstByte = buf[i];
          let codePoint = null;
          let bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
          if (i + bytesPerSequence <= end) {
            let secondByte, thirdByte, fourthByte, tempCodePoint;
            switch (bytesPerSequence) {
              case 1:
                if (firstByte < 128) {
                  codePoint = firstByte;
                }
                break;
              case 2:
                secondByte = buf[i + 1];
                if ((secondByte & 192) === 128) {
                  tempCodePoint = (firstByte & 31) << 6 | secondByte & 63;
                  if (tempCodePoint > 127) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 3:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 12 | (secondByte & 63) << 6 | thirdByte & 63;
                  if (tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343)) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 4:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                fourthByte = buf[i + 3];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 18 | (secondByte & 63) << 12 | (thirdByte & 63) << 6 | fourthByte & 63;
                  if (tempCodePoint > 65535 && tempCodePoint < 1114112) {
                    codePoint = tempCodePoint;
                  }
                }
            }
          }
          if (codePoint === null) {
            codePoint = 65533;
            bytesPerSequence = 1;
          } else if (codePoint > 65535) {
            codePoint -= 65536;
            res.push(codePoint >>> 10 & 1023 | 55296);
            codePoint = 56320 | codePoint & 1023;
          }
          res.push(codePoint);
          i += bytesPerSequence;
        }
        return decodeCodePointsArray(res);
      }
      var MAX_ARGUMENTS_LENGTH = 4096;
      function decodeCodePointsArray(codePoints) {
        const len = codePoints.length;
        if (len <= MAX_ARGUMENTS_LENGTH) {
          return String.fromCharCode.apply(String, codePoints);
        }
        let res = "";
        let i = 0;
        while (i < len) {
          res += String.fromCharCode.apply(
            String,
            codePoints.slice(i, i += MAX_ARGUMENTS_LENGTH)
          );
        }
        return res;
      }
      function asciiSlice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i] & 127);
        }
        return ret;
      }
      function latin1Slice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i]);
        }
        return ret;
      }
      function hexSlice(buf, start, end) {
        const len = buf.length;
        if (!start || start < 0) start = 0;
        if (!end || end < 0 || end > len) end = len;
        let out = "";
        for (let i = start; i < end; ++i) {
          out += hexSliceLookupTable[buf[i]];
        }
        return out;
      }
      function utf16leSlice(buf, start, end) {
        const bytes = buf.slice(start, end);
        let res = "";
        for (let i = 0; i < bytes.length - 1; i += 2) {
          res += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
        }
        return res;
      }
      Buffer5.prototype.slice = function slice(start, end) {
        const len = this.length;
        start = ~~start;
        end = end === void 0 ? len : ~~end;
        if (start < 0) {
          start += len;
          if (start < 0) start = 0;
        } else if (start > len) {
          start = len;
        }
        if (end < 0) {
          end += len;
          if (end < 0) end = 0;
        } else if (end > len) {
          end = len;
        }
        if (end < start) end = start;
        const newBuf = this.subarray(start, end);
        Object.setPrototypeOf(newBuf, Buffer5.prototype);
        return newBuf;
      };
      function checkOffset(offset, ext, length) {
        if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
        if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
      }
      Buffer5.prototype.readUintLE = Buffer5.prototype.readUIntLE = function readUIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        return val;
      };
      Buffer5.prototype.readUintBE = Buffer5.prototype.readUIntBE = function readUIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          checkOffset(offset, byteLength2, this.length);
        }
        let val = this[offset + --byteLength2];
        let mul = 1;
        while (byteLength2 > 0 && (mul *= 256)) {
          val += this[offset + --byteLength2] * mul;
        }
        return val;
      };
      Buffer5.prototype.readUint8 = Buffer5.prototype.readUInt8 = function readUInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        return this[offset];
      };
      Buffer5.prototype.readUint16LE = Buffer5.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] | this[offset + 1] << 8;
      };
      Buffer5.prototype.readUint16BE = Buffer5.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] << 8 | this[offset + 1];
      };
      Buffer5.prototype.readUint32LE = Buffer5.prototype.readUInt32LE = function readUInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
      };
      Buffer5.prototype.readUint32BE = Buffer5.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
      };
      Buffer5.prototype.readBigUInt64LE = defineBigIntMethod(function readBigUInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const lo = first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24;
        const hi = this[++offset] + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + last * 2 ** 24;
        return BigInt(lo) + (BigInt(hi) << BigInt(32));
      });
      Buffer5.prototype.readBigUInt64BE = defineBigIntMethod(function readBigUInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const hi = first * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        const lo = this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last;
        return (BigInt(hi) << BigInt(32)) + BigInt(lo);
      });
      Buffer5.prototype.readIntLE = function readIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer5.prototype.readIntBE = function readIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let i = byteLength2;
        let mul = 1;
        let val = this[offset + --i];
        while (i > 0 && (mul *= 256)) {
          val += this[offset + --i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer5.prototype.readInt8 = function readInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        if (!(this[offset] & 128)) return this[offset];
        return (255 - this[offset] + 1) * -1;
      };
      Buffer5.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset] | this[offset + 1] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer5.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset + 1] | this[offset] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer5.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
      };
      Buffer5.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
      };
      Buffer5.prototype.readBigInt64LE = defineBigIntMethod(function readBigInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = this[offset + 4] + this[offset + 5] * 2 ** 8 + this[offset + 6] * 2 ** 16 + (last << 24);
        return (BigInt(val) << BigInt(32)) + BigInt(first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24);
      });
      Buffer5.prototype.readBigInt64BE = defineBigIntMethod(function readBigInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = (first << 24) + // Overflow
        this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        return (BigInt(val) << BigInt(32)) + BigInt(this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last);
      });
      Buffer5.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, true, 23, 4);
      };
      Buffer5.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, false, 23, 4);
      };
      Buffer5.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, true, 52, 8);
      };
      Buffer5.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, false, 52, 8);
      };
      function checkInt(buf, value, offset, ext, max, min) {
        if (!Buffer5.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
      }
      Buffer5.prototype.writeUintLE = Buffer5.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let mul = 1;
        let i = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer5.prototype.writeUintBE = Buffer5.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer5.prototype.writeUint8 = Buffer5.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 255, 0);
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer5.prototype.writeUint16LE = Buffer5.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer5.prototype.writeUint16BE = Buffer5.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer5.prototype.writeUint32LE = Buffer5.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset + 3] = value >>> 24;
        this[offset + 2] = value >>> 16;
        this[offset + 1] = value >>> 8;
        this[offset] = value & 255;
        return offset + 4;
      };
      Buffer5.prototype.writeUint32BE = Buffer5.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      function wrtBigUInt64LE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        return offset;
      }
      function wrtBigUInt64BE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset + 7] = lo;
        lo = lo >> 8;
        buf[offset + 6] = lo;
        lo = lo >> 8;
        buf[offset + 5] = lo;
        lo = lo >> 8;
        buf[offset + 4] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset + 3] = hi;
        hi = hi >> 8;
        buf[offset + 2] = hi;
        hi = hi >> 8;
        buf[offset + 1] = hi;
        hi = hi >> 8;
        buf[offset] = hi;
        return offset + 8;
      }
      Buffer5.prototype.writeBigUInt64LE = defineBigIntMethod(function writeBigUInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer5.prototype.writeBigUInt64BE = defineBigIntMethod(function writeBigUInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer5.prototype.writeIntLE = function writeIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = 0;
        let mul = 1;
        let sub = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i - 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer5.prototype.writeIntBE = function writeIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        let sub = 0;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i + 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer5.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 127, -128);
        if (value < 0) value = 255 + value + 1;
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer5.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer5.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer5.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        this[offset + 2] = value >>> 16;
        this[offset + 3] = value >>> 24;
        return offset + 4;
      };
      Buffer5.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        if (value < 0) value = 4294967295 + value + 1;
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      Buffer5.prototype.writeBigInt64LE = defineBigIntMethod(function writeBigInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      Buffer5.prototype.writeBigInt64BE = defineBigIntMethod(function writeBigInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      function checkIEEE754(buf, value, offset, ext, max, min) {
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
        if (offset < 0) throw new RangeError("Index out of range");
      }
      function writeFloat(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22);
        }
        ieee754.write(buf, value, offset, littleEndian, 23, 4);
        return offset + 4;
      }
      Buffer5.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
        return writeFloat(this, value, offset, true, noAssert);
      };
      Buffer5.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
        return writeFloat(this, value, offset, false, noAssert);
      };
      function writeDouble(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292);
        }
        ieee754.write(buf, value, offset, littleEndian, 52, 8);
        return offset + 8;
      }
      Buffer5.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
        return writeDouble(this, value, offset, true, noAssert);
      };
      Buffer5.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
        return writeDouble(this, value, offset, false, noAssert);
      };
      Buffer5.prototype.copy = function copy(target, targetStart, start, end) {
        if (!Buffer5.isBuffer(target)) throw new TypeError("argument should be a Buffer");
        if (!start) start = 0;
        if (!end && end !== 0) end = this.length;
        if (targetStart >= target.length) targetStart = target.length;
        if (!targetStart) targetStart = 0;
        if (end > 0 && end < start) end = start;
        if (end === start) return 0;
        if (target.length === 0 || this.length === 0) return 0;
        if (targetStart < 0) {
          throw new RangeError("targetStart out of bounds");
        }
        if (start < 0 || start >= this.length) throw new RangeError("Index out of range");
        if (end < 0) throw new RangeError("sourceEnd out of bounds");
        if (end > this.length) end = this.length;
        if (target.length - targetStart < end - start) {
          end = target.length - targetStart + start;
        }
        const len = end - start;
        if (this === target && typeof Uint8Array.prototype.copyWithin === "function") {
          this.copyWithin(targetStart, start, end);
        } else {
          Uint8Array.prototype.set.call(
            target,
            this.subarray(start, end),
            targetStart
          );
        }
        return len;
      };
      Buffer5.prototype.fill = function fill(val, start, end, encoding) {
        if (typeof val === "string") {
          if (typeof start === "string") {
            encoding = start;
            start = 0;
            end = this.length;
          } else if (typeof end === "string") {
            encoding = end;
            end = this.length;
          }
          if (encoding !== void 0 && typeof encoding !== "string") {
            throw new TypeError("encoding must be a string");
          }
          if (typeof encoding === "string" && !Buffer5.isEncoding(encoding)) {
            throw new TypeError("Unknown encoding: " + encoding);
          }
          if (val.length === 1) {
            const code = val.charCodeAt(0);
            if (encoding === "utf8" && code < 128 || encoding === "latin1") {
              val = code;
            }
          }
        } else if (typeof val === "number") {
          val = val & 255;
        } else if (typeof val === "boolean") {
          val = Number(val);
        }
        if (start < 0 || this.length < start || this.length < end) {
          throw new RangeError("Out of range index");
        }
        if (end <= start) {
          return this;
        }
        start = start >>> 0;
        end = end === void 0 ? this.length : end >>> 0;
        if (!val) val = 0;
        let i;
        if (typeof val === "number") {
          for (i = start; i < end; ++i) {
            this[i] = val;
          }
        } else {
          const bytes = Buffer5.isBuffer(val) ? val : Buffer5.from(val, encoding);
          const len = bytes.length;
          if (len === 0) {
            throw new TypeError('The value "' + val + '" is invalid for argument "value"');
          }
          for (i = 0; i < end - start; ++i) {
            this[i + start] = bytes[i % len];
          }
        }
        return this;
      };
      var errors = {};
      function E(sym, getMessage, Base) {
        errors[sym] = class NodeError extends Base {
          constructor() {
            super();
            Object.defineProperty(this, "message", {
              value: getMessage.apply(this, arguments),
              writable: true,
              configurable: true
            });
            this.name = `${this.name} [${sym}]`;
            this.stack;
            delete this.name;
          }
          get code() {
            return sym;
          }
          set code(value) {
            Object.defineProperty(this, "code", {
              configurable: true,
              enumerable: true,
              value,
              writable: true
            });
          }
          toString() {
            return `${this.name} [${sym}]: ${this.message}`;
          }
        };
      }
      E(
        "ERR_BUFFER_OUT_OF_BOUNDS",
        function(name) {
          if (name) {
            return `${name} is outside of buffer bounds`;
          }
          return "Attempt to access memory outside buffer bounds";
        },
        RangeError
      );
      E(
        "ERR_INVALID_ARG_TYPE",
        function(name, actual) {
          return `The "${name}" argument must be of type number. Received type ${typeof actual}`;
        },
        TypeError
      );
      E(
        "ERR_OUT_OF_RANGE",
        function(str, range, input) {
          let msg = `The value of "${str}" is out of range.`;
          let received = input;
          if (Number.isInteger(input) && Math.abs(input) > 2 ** 32) {
            received = addNumericalSeparator(String(input));
          } else if (typeof input === "bigint") {
            received = String(input);
            if (input > BigInt(2) ** BigInt(32) || input < -(BigInt(2) ** BigInt(32))) {
              received = addNumericalSeparator(received);
            }
            received += "n";
          }
          msg += ` It must be ${range}. Received ${received}`;
          return msg;
        },
        RangeError
      );
      function addNumericalSeparator(val) {
        let res = "";
        let i = val.length;
        const start = val[0] === "-" ? 1 : 0;
        for (; i >= start + 4; i -= 3) {
          res = `_${val.slice(i - 3, i)}${res}`;
        }
        return `${val.slice(0, i)}${res}`;
      }
      function checkBounds(buf, offset, byteLength2) {
        validateNumber(offset, "offset");
        if (buf[offset] === void 0 || buf[offset + byteLength2] === void 0) {
          boundsError(offset, buf.length - (byteLength2 + 1));
        }
      }
      function checkIntBI(value, min, max, buf, offset, byteLength2) {
        if (value > max || value < min) {
          const n = typeof min === "bigint" ? "n" : "";
          let range;
          if (byteLength2 > 3) {
            if (min === 0 || min === BigInt(0)) {
              range = `>= 0${n} and < 2${n} ** ${(byteLength2 + 1) * 8}${n}`;
            } else {
              range = `>= -(2${n} ** ${(byteLength2 + 1) * 8 - 1}${n}) and < 2 ** ${(byteLength2 + 1) * 8 - 1}${n}`;
            }
          } else {
            range = `>= ${min}${n} and <= ${max}${n}`;
          }
          throw new errors.ERR_OUT_OF_RANGE("value", range, value);
        }
        checkBounds(buf, offset, byteLength2);
      }
      function validateNumber(value, name) {
        if (typeof value !== "number") {
          throw new errors.ERR_INVALID_ARG_TYPE(name, "number", value);
        }
      }
      function boundsError(value, length, type) {
        if (Math.floor(value) !== value) {
          validateNumber(value, type);
          throw new errors.ERR_OUT_OF_RANGE(type || "offset", "an integer", value);
        }
        if (length < 0) {
          throw new errors.ERR_BUFFER_OUT_OF_BOUNDS();
        }
        throw new errors.ERR_OUT_OF_RANGE(
          type || "offset",
          `>= ${type ? 1 : 0} and <= ${length}`,
          value
        );
      }
      var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;
      function base64clean(str) {
        str = str.split("=")[0];
        str = str.trim().replace(INVALID_BASE64_RE, "");
        if (str.length < 2) return "";
        while (str.length % 4 !== 0) {
          str = str + "=";
        }
        return str;
      }
      function utf8ToBytes(string, units) {
        units = units || Infinity;
        let codePoint;
        const length = string.length;
        let leadSurrogate = null;
        const bytes = [];
        for (let i = 0; i < length; ++i) {
          codePoint = string.charCodeAt(i);
          if (codePoint > 55295 && codePoint < 57344) {
            if (!leadSurrogate) {
              if (codePoint > 56319) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              } else if (i + 1 === length) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              }
              leadSurrogate = codePoint;
              continue;
            }
            if (codePoint < 56320) {
              if ((units -= 3) > -1) bytes.push(239, 191, 189);
              leadSurrogate = codePoint;
              continue;
            }
            codePoint = (leadSurrogate - 55296 << 10 | codePoint - 56320) + 65536;
          } else if (leadSurrogate) {
            if ((units -= 3) > -1) bytes.push(239, 191, 189);
          }
          leadSurrogate = null;
          if (codePoint < 128) {
            if ((units -= 1) < 0) break;
            bytes.push(codePoint);
          } else if (codePoint < 2048) {
            if ((units -= 2) < 0) break;
            bytes.push(
              codePoint >> 6 | 192,
              codePoint & 63 | 128
            );
          } else if (codePoint < 65536) {
            if ((units -= 3) < 0) break;
            bytes.push(
              codePoint >> 12 | 224,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else if (codePoint < 1114112) {
            if ((units -= 4) < 0) break;
            bytes.push(
              codePoint >> 18 | 240,
              codePoint >> 12 & 63 | 128,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else {
            throw new Error("Invalid code point");
          }
        }
        return bytes;
      }
      function asciiToBytes(str) {
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          byteArray.push(str.charCodeAt(i) & 255);
        }
        return byteArray;
      }
      function utf16leToBytes(str, units) {
        let c, hi, lo;
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          if ((units -= 2) < 0) break;
          c = str.charCodeAt(i);
          hi = c >> 8;
          lo = c % 256;
          byteArray.push(lo);
          byteArray.push(hi);
        }
        return byteArray;
      }
      function base64ToBytes(str) {
        return base64.toByteArray(base64clean(str));
      }
      function blitBuffer(src, dst, offset, length) {
        let i;
        for (i = 0; i < length; ++i) {
          if (i + offset >= dst.length || i >= src.length) break;
          dst[i + offset] = src[i];
        }
        return i;
      }
      function isInstance(obj, type) {
        return obj instanceof type || obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name;
      }
      function numberIsNaN(obj) {
        return obj !== obj;
      }
      var hexSliceLookupTable = (function() {
        const alphabet = "0123456789abcdef";
        const table = new Array(256);
        for (let i = 0; i < 16; ++i) {
          const i16 = i * 16;
          for (let j = 0; j < 16; ++j) {
            table[i16 + j] = alphabet[i] + alphabet[j];
          }
        }
        return table;
      })();
      function defineBigIntMethod(fn) {
        return typeof BigInt === "undefined" ? BufferBigIntNotDefined : fn;
      }
      function BufferBigIntNotDefined() {
        throw new Error("BigInt not supported");
      }
    }
  });

  // prelude.mjs
  var import_buffer;
  var init_prelude = __esm({
    "prelude.mjs"() {
      import_buffer = __toESM(require_buffer(), 1);
      globalThis.Buffer = import_buffer.Buffer;
      if (typeof globalThis.process === "undefined") {
        globalThis.process = { env: {}, platform: "browser", argv: [], cwd: () => "/" };
      }
    }
  });

  // entry.mjs
  var entry_exports = {};
  __export(entry_exports, {
    formatRpSummary: () => formatRpSummary,
    inspectRp: () => inspectRp,
    readAnnotations: () => readAnnotations,
    readRp: () => readRp
  });
  init_prelude();
  var import_buffer3 = __toESM(require_buffer(), 1);

  // ../AxureRP-return-rp/scripts/rp-read.mjs
  init_prelude();

  // shims/fs.mjs
  init_prelude();
  function readFileSync() {
    throw new Error("fs.readFileSync is not available in the browser build");
  }

  // shims/crypto.mjs
  init_prelude();
  function sha256Hex(input) {
    const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
    const K = new Uint32Array([
      1116352408,
      1899447441,
      3049323471,
      3921009573,
      961987163,
      1508970993,
      2453635748,
      2870763221,
      3624381080,
      310598401,
      607225278,
      1426881987,
      1925078388,
      2162078206,
      2614888103,
      3248222580,
      3835390401,
      4022224774,
      264347078,
      604807628,
      770255983,
      1249150122,
      1555081692,
      1996064986,
      2554220882,
      2821834349,
      2952996808,
      3210313671,
      3336571891,
      3584528711,
      113926993,
      338241895,
      666307205,
      773529912,
      1294757372,
      1396182291,
      1695183700,
      1986661051,
      2177026350,
      2456956037,
      2730485921,
      2820302411,
      3259730800,
      3345764771,
      3516065817,
      3600352804,
      4094571909,
      275423344,
      430227734,
      506948616,
      659060556,
      883997877,
      958139571,
      1322822218,
      1537002063,
      1747873779,
      1955562222,
      2024104815,
      2227730452,
      2361852424,
      2428436474,
      2756734187,
      3204031479,
      3329325298
    ]);
    const H = new Uint32Array([1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225]);
    const len = bytes.length;
    const padded = new Uint8Array(Math.ceil((len + 9) / 64) * 64);
    padded.set(bytes);
    padded[len] = 128;
    const bitLen = len * 8;
    const dv = new DataView(padded.buffer);
    dv.setUint32(padded.length - 8, Math.floor(bitLen / 4294967296));
    dv.setUint32(padded.length - 4, bitLen >>> 0);
    const W = new Uint32Array(64);
    for (let off = 0; off < padded.length; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = (W[i - 15] >>> 7 | W[i - 15] << 25) ^ (W[i - 15] >>> 18 | W[i - 15] << 14) ^ W[i - 15] >>> 3;
        const s1 = (W[i - 2] >>> 17 | W[i - 2] << 15) ^ (W[i - 2] >>> 19 | W[i - 2] << 13) ^ W[i - 2] >>> 10;
        W[i] = W[i - 16] + s0 + W[i - 7] + s1 >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7);
        const ch = e & f ^ ~e & g;
        const t1 = h + S1 + ch + K[i] + W[i] >>> 0;
        const S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10);
        const maj = a & b ^ a & c ^ b & c;
        const t2 = S0 + maj >>> 0;
        h = g;
        g = f;
        f = e;
        e = d + t1 >>> 0;
        d = c;
        c = b;
        b = a;
        a = t1 + t2 >>> 0;
      }
      H[0] = H[0] + a >>> 0;
      H[1] = H[1] + b >>> 0;
      H[2] = H[2] + c >>> 0;
      H[3] = H[3] + d >>> 0;
      H[4] = H[4] + e >>> 0;
      H[5] = H[5] + f >>> 0;
      H[6] = H[6] + g >>> 0;
      H[7] = H[7] + h >>> 0;
    }
    return [...H].map((x) => x.toString(16).padStart(8, "0")).join("");
  }
  function createHash(alg = "sha256") {
    const chunks = [];
    const api = {
      update(value) {
        chunks.push(typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value));
        return api;
      },
      digest(enc) {
        const total = chunks.reduce((n, c) => n + c.length, 0);
        const merged = new Uint8Array(total);
        let p = 0;
        for (const c of chunks) {
          merged.set(c, p);
          p += c.length;
        }
        const hex = sha256Hex(merged);
        if (enc === "hex") return hex;
        let binary = "";
        for (let i = 0; i < hex.length; i += 2) binary += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16));
        return btoa(binary);
      }
    };
    return api;
  }

  // shims/url.mjs
  init_prelude();
  function fileURLToPath(value) {
    return String(value);
  }

  // ../AxureRP-return-rp/scripts/rp-records.mjs
  init_prelude();

  // shims/zlib.mjs
  init_prelude();
  var import_buffer2 = __toESM(require_buffer(), 1);

  // node_modules/pako/dist/pako.mjs
  init_prelude();
  var Z_FIXED$1 = 4;
  var Z_BINARY = 0;
  var Z_TEXT = 1;
  var Z_UNKNOWN = 2;
  function zero$1(buf) {
    let len = buf.length;
    while (--len >= 0) buf[len] = 0;
  }
  var STORED_BLOCK = 0;
  var STATIC_TREES = 1;
  var DYN_TREES = 2;
  var LENGTH_CODES = 29;
  var LITERALS = 256;
  var L_CODES = 286;
  var D_CODES = 30;
  var BL_CODES = 19;
  var HEAP_SIZE$1 = 573;
  var MAX_BITS = 15;
  var Buf_size = 16;
  var END_BLOCK = 256;
  var REP_3_6 = 16;
  var REPZ_3_10 = 17;
  var REPZ_11_138 = 18;
  var extra_lbits = new Uint8Array([
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    2,
    2,
    2,
    2,
    3,
    3,
    3,
    3,
    4,
    4,
    4,
    4,
    5,
    5,
    5,
    5,
    0
  ]);
  var extra_dbits = new Uint8Array([
    0,
    0,
    0,
    0,
    1,
    1,
    2,
    2,
    3,
    3,
    4,
    4,
    5,
    5,
    6,
    6,
    7,
    7,
    8,
    8,
    9,
    9,
    10,
    10,
    11,
    11,
    12,
    12,
    13,
    13
  ]);
  var extra_blbits = new Uint8Array([
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    2,
    3,
    7
  ]);
  var bl_order = new Uint8Array([
    16,
    17,
    18,
    0,
    8,
    7,
    9,
    6,
    10,
    5,
    11,
    4,
    12,
    3,
    13,
    2,
    14,
    1,
    15
  ]);
  var DIST_CODE_LEN = 512;
  var static_ltree = new Array(288 * 2);
  zero$1(static_ltree);
  var static_dtree = new Array(D_CODES * 2);
  zero$1(static_dtree);
  var _dist_code = new Array(DIST_CODE_LEN);
  zero$1(_dist_code);
  var _length_code = new Array(256);
  zero$1(_length_code);
  var base_length = new Array(LENGTH_CODES);
  zero$1(base_length);
  var base_dist = new Array(D_CODES);
  zero$1(base_dist);
  var d_code = (dist) => {
    return dist < 256 ? _dist_code[dist] : _dist_code[256 + (dist >>> 7)];
  };
  var put_short = (s, w) => {
    s.pending_buf[s.pending++] = w & 255;
    s.pending_buf[s.pending++] = w >>> 8 & 255;
  };
  var send_bits = (s, value, length) => {
    if (s.bi_valid > Buf_size - length) {
      s.bi_buf |= value << s.bi_valid & 65535;
      put_short(s, s.bi_buf);
      s.bi_buf = value >> Buf_size - s.bi_valid;
      s.bi_valid += length - Buf_size;
    } else {
      s.bi_buf |= value << s.bi_valid & 65535;
      s.bi_valid += length;
    }
  };
  var send_code = (s, c, tree) => {
    send_bits(s, tree[c * 2], tree[c * 2 + 1]);
  };
  var bi_reverse = (code, len) => {
    let res = 0;
    do {
      res |= code & 1;
      code >>>= 1;
      res <<= 1;
    } while (--len > 0);
    return res >>> 1;
  };
  var gen_bitlen = (s, desc) => {
    const tree = desc.dyn_tree;
    const max_code = desc.max_code;
    const stree = desc.stat_desc.static_tree;
    const has_stree = desc.stat_desc.has_stree;
    const extra = desc.stat_desc.extra_bits;
    const base = desc.stat_desc.extra_base;
    const max_length = desc.stat_desc.max_length;
    let h;
    let n, m;
    let bits;
    let xbits;
    let f;
    let overflow = 0;
    for (bits = 0; bits <= MAX_BITS; bits++) s.bl_count[bits] = 0;
    tree[s.heap[s.heap_max] * 2 + 1] = 0;
    for (h = s.heap_max + 1; h < HEAP_SIZE$1; h++) {
      n = s.heap[h];
      bits = tree[tree[n * 2 + 1] * 2 + 1] + 1;
      if (bits > max_length) {
        bits = max_length;
        overflow++;
      }
      tree[n * 2 + 1] = bits;
      if (n > max_code) continue;
      s.bl_count[bits]++;
      xbits = 0;
      if (n >= base) xbits = extra[n - base];
      f = tree[n * 2];
      s.opt_len += f * (bits + xbits);
      if (has_stree) s.static_len += f * (stree[n * 2 + 1] + xbits);
    }
    if (overflow === 0) return;
    do {
      bits = max_length - 1;
      while (s.bl_count[bits] === 0) bits--;
      s.bl_count[bits]--;
      s.bl_count[bits + 1] += 2;
      s.bl_count[max_length]--;
      overflow -= 2;
    } while (overflow > 0);
    for (bits = max_length; bits !== 0; bits--) {
      n = s.bl_count[bits];
      while (n !== 0) {
        m = s.heap[--h];
        if (m > max_code) continue;
        if (tree[m * 2 + 1] !== bits) {
          s.opt_len += (bits - tree[m * 2 + 1]) * tree[m * 2];
          tree[m * 2 + 1] = bits;
        }
        n--;
      }
    }
  };
  var gen_codes = (tree, max_code, bl_count) => {
    const next_code = new Array(16);
    let code = 0;
    let bits;
    let n;
    for (bits = 1; bits <= MAX_BITS; bits++) {
      code = code + bl_count[bits - 1] << 1;
      next_code[bits] = code;
    }
    for (n = 0; n <= max_code; n++) {
      let len = tree[n * 2 + 1];
      if (len === 0) continue;
      tree[n * 2] = bi_reverse(next_code[len]++, len);
    }
  };
  var init_block = (s) => {
    let n;
    for (n = 0; n < L_CODES; n++) s.dyn_ltree[n * 2] = 0;
    for (n = 0; n < D_CODES; n++) s.dyn_dtree[n * 2] = 0;
    for (n = 0; n < BL_CODES; n++) s.bl_tree[n * 2] = 0;
    s.dyn_ltree[END_BLOCK * 2] = 1;
    s.opt_len = s.static_len = 0;
    s.sym_next = s.matches = 0;
  };
  var bi_windup = (s) => {
    if (s.bi_valid > 8) put_short(s, s.bi_buf);
    else if (s.bi_valid > 0) s.pending_buf[s.pending++] = s.bi_buf;
    s.bi_buf = 0;
    s.bi_valid = 0;
  };
  var smaller = (tree, n, m, depth) => {
    const _n2 = n * 2;
    const _m2 = m * 2;
    return tree[_n2] < tree[_m2] || tree[_n2] === tree[_m2] && depth[n] <= depth[m];
  };
  var pqdownheap = (s, tree, k) => {
    const v = s.heap[k];
    let j = k << 1;
    while (j <= s.heap_len) {
      if (j < s.heap_len && smaller(tree, s.heap[j + 1], s.heap[j], s.depth)) j++;
      if (smaller(tree, v, s.heap[j], s.depth)) break;
      s.heap[k] = s.heap[j];
      k = j;
      j <<= 1;
    }
    s.heap[k] = v;
  };
  var compress_block = (s, ltree, dtree) => {
    let dist;
    let lc;
    let sx = 0;
    let code;
    let extra;
    if (s.sym_next !== 0) do {
      dist = s.pending_buf[s.sym_buf + sx++] & 255;
      dist += (s.pending_buf[s.sym_buf + sx++] & 255) << 8;
      lc = s.pending_buf[s.sym_buf + sx++];
      if (dist === 0) send_code(s, lc, ltree);
      else {
        code = _length_code[lc];
        send_code(s, code + LITERALS + 1, ltree);
        extra = extra_lbits[code];
        if (extra !== 0) {
          lc -= base_length[code];
          send_bits(s, lc, extra);
        }
        dist--;
        code = d_code(dist);
        send_code(s, code, dtree);
        extra = extra_dbits[code];
        if (extra !== 0) {
          dist -= base_dist[code];
          send_bits(s, dist, extra);
        }
      }
    } while (sx < s.sym_next);
    send_code(s, END_BLOCK, ltree);
  };
  var build_tree = (s, desc) => {
    const tree = desc.dyn_tree;
    const stree = desc.stat_desc.static_tree;
    const has_stree = desc.stat_desc.has_stree;
    const elems = desc.stat_desc.elems;
    let n, m;
    let max_code = -1;
    let node;
    s.heap_len = 0;
    s.heap_max = HEAP_SIZE$1;
    for (n = 0; n < elems; n++) if (tree[n * 2] !== 0) {
      s.heap[++s.heap_len] = max_code = n;
      s.depth[n] = 0;
    } else tree[n * 2 + 1] = 0;
    while (s.heap_len < 2) {
      node = s.heap[++s.heap_len] = max_code < 2 ? ++max_code : 0;
      tree[node * 2] = 1;
      s.depth[node] = 0;
      s.opt_len--;
      if (has_stree) s.static_len -= stree[node * 2 + 1];
    }
    desc.max_code = max_code;
    for (n = s.heap_len >> 1; n >= 1; n--) pqdownheap(s, tree, n);
    node = elems;
    do {
      n = s.heap[1];
      s.heap[1] = s.heap[s.heap_len--];
      pqdownheap(s, tree, 1);
      m = s.heap[1];
      s.heap[--s.heap_max] = n;
      s.heap[--s.heap_max] = m;
      tree[node * 2] = tree[n * 2] + tree[m * 2];
      s.depth[node] = (s.depth[n] >= s.depth[m] ? s.depth[n] : s.depth[m]) + 1;
      tree[n * 2 + 1] = tree[m * 2 + 1] = node;
      s.heap[1] = node++;
      pqdownheap(s, tree, 1);
    } while (s.heap_len >= 2);
    s.heap[--s.heap_max] = s.heap[1];
    gen_bitlen(s, desc);
    gen_codes(tree, max_code, s.bl_count);
  };
  var scan_tree = (s, tree, max_code) => {
    let n;
    let prevlen = -1;
    let curlen;
    let nextlen = tree[1];
    let count = 0;
    let max_count = 7;
    let min_count = 4;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;
    }
    tree[(max_code + 1) * 2 + 1] = 65535;
    for (n = 0; n <= max_code; n++) {
      curlen = nextlen;
      nextlen = tree[(n + 1) * 2 + 1];
      if (++count < max_count && curlen === nextlen) continue;
      else if (count < min_count) s.bl_tree[curlen * 2] += count;
      else if (curlen !== 0) {
        if (curlen !== prevlen) s.bl_tree[curlen * 2]++;
        s.bl_tree[REP_3_6 * 2]++;
      } else if (count <= 10) s.bl_tree[REPZ_3_10 * 2]++;
      else s.bl_tree[REPZ_11_138 * 2]++;
      count = 0;
      prevlen = curlen;
      if (nextlen === 0) {
        max_count = 138;
        min_count = 3;
      } else if (curlen === nextlen) {
        max_count = 6;
        min_count = 3;
      } else {
        max_count = 7;
        min_count = 4;
      }
    }
  };
  var send_tree = (s, tree, max_code) => {
    let n;
    let prevlen = -1;
    let curlen;
    let nextlen = tree[1];
    let count = 0;
    let max_count = 7;
    let min_count = 4;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;
    }
    for (n = 0; n <= max_code; n++) {
      curlen = nextlen;
      nextlen = tree[(n + 1) * 2 + 1];
      if (++count < max_count && curlen === nextlen) continue;
      else if (count < min_count) do
        send_code(s, curlen, s.bl_tree);
      while (--count !== 0);
      else if (curlen !== 0) {
        if (curlen !== prevlen) {
          send_code(s, curlen, s.bl_tree);
          count--;
        }
        send_code(s, REP_3_6, s.bl_tree);
        send_bits(s, count - 3, 2);
      } else if (count <= 10) {
        send_code(s, REPZ_3_10, s.bl_tree);
        send_bits(s, count - 3, 3);
      } else {
        send_code(s, REPZ_11_138, s.bl_tree);
        send_bits(s, count - 11, 7);
      }
      count = 0;
      prevlen = curlen;
      if (nextlen === 0) {
        max_count = 138;
        min_count = 3;
      } else if (curlen === nextlen) {
        max_count = 6;
        min_count = 3;
      } else {
        max_count = 7;
        min_count = 4;
      }
    }
  };
  var build_bl_tree = (s) => {
    let max_blindex;
    scan_tree(s, s.dyn_ltree, s.l_desc.max_code);
    scan_tree(s, s.dyn_dtree, s.d_desc.max_code);
    build_tree(s, s.bl_desc);
    for (max_blindex = BL_CODES - 1; max_blindex >= 3; max_blindex--) if (s.bl_tree[bl_order[max_blindex] * 2 + 1] !== 0) break;
    s.opt_len += 3 * (max_blindex + 1) + 5 + 5 + 4;
    return max_blindex;
  };
  var send_all_trees = (s, lcodes, dcodes, blcodes) => {
    let rank;
    send_bits(s, lcodes - 257, 5);
    send_bits(s, dcodes - 1, 5);
    send_bits(s, blcodes - 4, 4);
    for (rank = 0; rank < blcodes; rank++) send_bits(s, s.bl_tree[bl_order[rank] * 2 + 1], 3);
    send_tree(s, s.dyn_ltree, lcodes - 1);
    send_tree(s, s.dyn_dtree, dcodes - 1);
  };
  var detect_data_type = (s) => {
    let block_mask = 4093624447;
    let n;
    for (n = 0; n <= 31; n++, block_mask >>>= 1) if (block_mask & 1 && s.dyn_ltree[n * 2] !== 0) return Z_BINARY;
    if (s.dyn_ltree[18] !== 0 || s.dyn_ltree[20] !== 0 || s.dyn_ltree[26] !== 0) return Z_TEXT;
    for (n = 32; n < LITERALS; n++) if (s.dyn_ltree[n * 2] !== 0) return Z_TEXT;
    return Z_BINARY;
  };
  var _tr_stored_block = (s, buf, stored_len, last) => {
    send_bits(s, (STORED_BLOCK << 1) + (last ? 1 : 0), 3);
    bi_windup(s);
    put_short(s, stored_len);
    put_short(s, ~stored_len);
    if (stored_len) s.pending_buf.set(s.window.subarray(buf, buf + stored_len), s.pending);
    s.pending += stored_len;
  };
  var _tr_flush_block = (s, buf, stored_len, last) => {
    let opt_lenb, static_lenb;
    let max_blindex = 0;
    if (s.level > 0) {
      if (s.strm.data_type === Z_UNKNOWN) s.strm.data_type = detect_data_type(s);
      build_tree(s, s.l_desc);
      build_tree(s, s.d_desc);
      max_blindex = build_bl_tree(s);
      opt_lenb = s.opt_len + 3 + 7 >>> 3;
      static_lenb = s.static_len + 3 + 7 >>> 3;
      if (static_lenb <= opt_lenb || s.strategy === Z_FIXED$1) opt_lenb = static_lenb;
    } else opt_lenb = static_lenb = stored_len + 5;
    if (stored_len + 4 <= opt_lenb && buf !== -1) _tr_stored_block(s, buf, stored_len, last);
    else if (s.strategy === Z_FIXED$1 || static_lenb === opt_lenb) {
      send_bits(s, (STATIC_TREES << 1) + (last ? 1 : 0), 3);
      compress_block(s, static_ltree, static_dtree);
    } else {
      send_bits(s, (DYN_TREES << 1) + (last ? 1 : 0), 3);
      send_all_trees(s, s.l_desc.max_code + 1, s.d_desc.max_code + 1, max_blindex + 1);
      compress_block(s, s.dyn_ltree, s.dyn_dtree);
    }
    init_block(s);
    if (last) bi_windup(s);
  };
  var _tr_tally = (s, dist, lc) => {
    s.pending_buf[s.sym_buf + s.sym_next++] = dist;
    s.pending_buf[s.sym_buf + s.sym_next++] = dist >> 8;
    s.pending_buf[s.sym_buf + s.sym_next++] = lc;
    if (dist === 0) s.dyn_ltree[lc * 2]++;
    else {
      s.matches++;
      dist--;
      s.dyn_ltree[(_length_code[lc] + LITERALS + 1) * 2]++;
      s.dyn_dtree[d_code(dist) * 2]++;
    }
    return s.sym_next === s.sym_end;
  };
  var adler32 = (adler, buf, len, pos) => {
    let s1 = adler & 65535 | 0, s2 = adler >>> 16 & 65535 | 0, n = 0;
    while (len !== 0) {
      n = len > 2e3 ? 2e3 : len;
      len -= n;
      do {
        s1 = s1 + buf[pos++] | 0;
        s2 = s2 + s1 | 0;
      } while (--n);
      s1 %= 65521;
      s2 %= 65521;
    }
    return s1 | s2 << 16 | 0;
  };
  var makeTable = () => {
    const table = new Uint32Array(256 * 8);
    let c;
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      table[n] = c;
    }
    for (let n = 0; n < 256; n++) {
      c = table[n];
      for (let k = 256; k < 256 * 8; k += 256) {
        c = table[c & 255] ^ c >>> 8;
        table[k + n] = c;
      }
    }
    return table;
  };
  var crcTable = makeTable();
  var crc32 = (crc, buf, len, pos) => {
    const t = crcTable;
    const end = pos + len;
    let i = pos;
    crc ^= -1;
    for (const end8 = end - 7; i < end8; i += 8) {
      crc ^= buf[i] | buf[i + 1] << 8 | buf[i + 2] << 16 | buf[i + 3] << 24;
      crc = t[1792 + (crc & 255)] ^ t[1536 + (crc >>> 8 & 255)] ^ t[1280 + (crc >>> 16 & 255)] ^ t[1024 + (crc >>> 24)] ^ t[768 + buf[i + 4]] ^ t[512 + buf[i + 5]] ^ t[256 + buf[i + 6]] ^ t[buf[i + 7]];
    }
    for (; i < end; i++) crc = crc >>> 8 ^ t[(crc ^ buf[i]) & 255];
    return crc ^ -1;
  };
  var messages_default = {
    2: "need dictionary",
    1: "stream end",
    0: "",
    "-1": "file error",
    "-2": "stream error",
    "-3": "data error",
    "-4": "insufficient memory",
    "-5": "buffer error",
    "-6": "incompatible version"
  };
  var MIN_MATCH = 3;
  var MAX_MATCH = 258;
  var MIN_LOOKAHEAD = 262;
  var BS_NEED_MORE = 1;
  var BS_BLOCK_DONE = 2;
  var BS_FINISH_STARTED = 3;
  var BS_FINISH_DONE = 4;
  var slide_hash = (s) => {
    let n, m;
    let p;
    let wsize = s.w_size;
    n = s.hash_size;
    p = n;
    do {
      m = s.head[--p];
      s.head[p] = m >= wsize ? m - wsize : 0;
    } while (--n);
    n = wsize;
    p = n;
    do {
      m = s.prev[--p];
      s.prev[p] = m >= wsize ? m - wsize : 0;
    } while (--n);
  };
  var HASH = (s, prev, data) => (prev << s.hash_shift ^ data) & s.hash_mask;
  var INSERT_STRING = (s, str) => {
    let h;
    if (s.legacy_hash) h = s.ins_h = HASH(s, s.ins_h, s.window[str + MIN_MATCH - 1]);
    else {
      const w = s.window;
      const value = w[str] | w[str + 1] << 8 | w[str + 2] << 16 | w[str + 3] << 24;
      h = s.ins_h = Math.imul(value, 66521) + 66521 >>> 16 & s.hash_mask;
    }
    const hash_head = s.prev[str & s.w_mask] = s.head[h];
    s.head[h] = str;
    return hash_head;
  };
  var flush_pending = (strm) => {
    const s = strm.state;
    let len = s.pending;
    if (len > strm.avail_out) len = strm.avail_out;
    if (len === 0) return;
    strm.output.set(s.pending_buf.subarray(s.pending_out, s.pending_out + len), strm.next_out);
    strm.next_out += len;
    s.pending_out += len;
    strm.total_out += len;
    strm.avail_out -= len;
    s.pending -= len;
    if (s.pending === 0) s.pending_out = 0;
  };
  var flush_block_only = (s, last) => {
    _tr_flush_block(s, s.block_start >= 0 ? s.block_start : -1, s.strstart - s.block_start, last);
    s.block_start = s.strstart;
    flush_pending(s.strm);
  };
  var read_buf = (strm, buf, start, size) => {
    let len = strm.avail_in;
    if (len > size) len = size;
    if (len === 0) return 0;
    strm.avail_in -= len;
    buf.set(strm.input.subarray(strm.next_in, strm.next_in + len), start);
    if (strm.state.wrap === 1) strm.adler = adler32(strm.adler, buf, len, start);
    else if (strm.state.wrap === 2) strm.adler = crc32(strm.adler, buf, len, start);
    strm.next_in += len;
    strm.total_in += len;
    return len;
  };
  var longest_match = (s, cur_match) => {
    let chain_length = s.max_chain_length;
    let scan = s.strstart;
    let match;
    let len;
    let best_len = s.prev_length;
    let nice_match = s.nice_match;
    const limit = s.strstart > s.w_size - MIN_LOOKAHEAD ? s.strstart - (s.w_size - MIN_LOOKAHEAD) : 0;
    const _win = s.window;
    const wmask = s.w_mask;
    const prev = s.prev;
    const strend = s.strstart + MAX_MATCH;
    let scan_end1 = _win[scan + best_len - 1];
    let scan_end = _win[scan + best_len];
    if (s.prev_length >= s.good_match) chain_length >>= 2;
    if (nice_match > s.lookahead) nice_match = s.lookahead;
    do {
      match = cur_match;
      if (_win[match + best_len] !== scan_end || _win[match + best_len - 1] !== scan_end1 || _win[match] !== _win[scan] || _win[++match] !== _win[scan + 1]) continue;
      scan += 2;
      match++;
      do
        ;
      while (_win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && scan < strend);
      len = MAX_MATCH - (strend - scan);
      scan = strend - MAX_MATCH;
      if (len > best_len) {
        s.match_start = cur_match;
        best_len = len;
        if (len >= nice_match) break;
        scan_end1 = _win[scan + best_len - 1];
        scan_end = _win[scan + best_len];
      }
    } while ((cur_match = prev[cur_match & wmask]) > limit && --chain_length !== 0);
    if (best_len <= s.lookahead) return best_len;
    return s.lookahead;
  };
  var fill_window = (s) => {
    const _w_size = s.w_size;
    let n, more, str;
    do {
      more = s.window_size - s.lookahead - s.strstart;
      if (s.strstart >= _w_size + (_w_size - MIN_LOOKAHEAD)) {
        s.window.set(s.window.subarray(_w_size, _w_size + _w_size - more), 0);
        s.match_start -= _w_size;
        s.strstart -= _w_size;
        s.block_start -= _w_size;
        if (s.insert > s.strstart) s.insert = s.strstart;
        slide_hash(s);
        more += _w_size;
      }
      if (s.strm.avail_in === 0) break;
      n = read_buf(s.strm, s.window, s.strstart + s.lookahead, more);
      s.lookahead += n;
      if (!s.legacy_hash) {
        if (s.lookahead + s.insert > MIN_MATCH) {
          str = s.strstart - s.insert;
          while (s.insert) {
            INSERT_STRING(s, str);
            str++;
            s.insert--;
            if (s.lookahead + s.insert <= MIN_MATCH) break;
          }
        }
      } else if (s.lookahead + s.insert >= MIN_MATCH) {
        str = s.strstart - s.insert;
        s.ins_h = s.window[str];
        s.ins_h = HASH(s, s.ins_h, s.window[str + 1]);
        while (s.insert) {
          INSERT_STRING(s, str);
          str++;
          s.insert--;
          if (s.lookahead + s.insert < MIN_MATCH) break;
        }
      }
    } while (s.lookahead < MIN_LOOKAHEAD && s.strm.avail_in !== 0);
  };
  var deflate_stored = (s, flush) => {
    let min_block = s.pending_buf_size - 5 > s.w_size ? s.w_size : s.pending_buf_size - 5;
    let len, left, have, last = 0;
    let used = s.strm.avail_in;
    do {
      len = 65535;
      have = s.bi_valid + 42 >> 3;
      if (s.strm.avail_out < have) break;
      have = s.strm.avail_out - have;
      left = s.strstart - s.block_start;
      if (len > left + s.strm.avail_in) len = left + s.strm.avail_in;
      if (len > have) len = have;
      if (len < min_block && (len === 0 && flush !== 4 || flush === 0 || len !== left + s.strm.avail_in)) break;
      last = flush === 4 && len === left + s.strm.avail_in ? 1 : 0;
      _tr_stored_block(s, 0, 0, last);
      s.pending_buf[s.pending - 4] = len;
      s.pending_buf[s.pending - 3] = len >> 8;
      s.pending_buf[s.pending - 2] = ~len;
      s.pending_buf[s.pending - 1] = ~len >> 8;
      flush_pending(s.strm);
      if (left) {
        if (left > len) left = len;
        s.strm.output.set(s.window.subarray(s.block_start, s.block_start + left), s.strm.next_out);
        s.strm.next_out += left;
        s.strm.avail_out -= left;
        s.strm.total_out += left;
        s.block_start += left;
        len -= left;
      }
      if (len) {
        read_buf(s.strm, s.strm.output, s.strm.next_out, len);
        s.strm.next_out += len;
        s.strm.avail_out -= len;
        s.strm.total_out += len;
      }
    } while (last === 0);
    used -= s.strm.avail_in;
    if (used) {
      if (used >= s.w_size) {
        s.matches = 2;
        s.window.set(s.strm.input.subarray(s.strm.next_in - s.w_size, s.strm.next_in), 0);
        s.strstart = s.w_size;
        s.insert = s.strstart;
      } else {
        if (s.window_size - s.strstart <= used) {
          s.strstart -= s.w_size;
          s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
          if (s.matches < 2) s.matches++;
          if (s.insert > s.strstart) s.insert = s.strstart;
        }
        s.window.set(s.strm.input.subarray(s.strm.next_in - used, s.strm.next_in), s.strstart);
        s.strstart += used;
        s.insert += used > s.w_size - s.insert ? s.w_size - s.insert : used;
      }
      s.block_start = s.strstart;
    }
    if (s.high_water < s.strstart) s.high_water = s.strstart;
    if (last) return BS_FINISH_DONE;
    if (flush !== 0 && flush !== 4 && s.strm.avail_in === 0 && s.strstart === s.block_start) return BS_BLOCK_DONE;
    have = s.window_size - s.strstart;
    if (s.strm.avail_in > have && s.block_start >= s.w_size) {
      s.block_start -= s.w_size;
      s.strstart -= s.w_size;
      s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
      if (s.matches < 2) s.matches++;
      have += s.w_size;
      if (s.insert > s.strstart) s.insert = s.strstart;
    }
    if (have > s.strm.avail_in) have = s.strm.avail_in;
    if (have) {
      read_buf(s.strm, s.window, s.strstart, have);
      s.strstart += have;
      s.insert += have > s.w_size - s.insert ? s.w_size - s.insert : have;
    }
    if (s.high_water < s.strstart) s.high_water = s.strstart;
    have = s.bi_valid + 42 >> 3;
    have = s.pending_buf_size - have > 65535 ? 65535 : s.pending_buf_size - have;
    min_block = have > s.w_size ? s.w_size : have;
    left = s.strstart - s.block_start;
    if (left >= min_block || (left || flush === 4) && flush !== 0 && s.strm.avail_in === 0 && left <= have) {
      len = left > have ? have : left;
      last = flush === 4 && s.strm.avail_in === 0 && len === left ? 1 : 0;
      _tr_stored_block(s, s.block_start, len, last);
      s.block_start += len;
      flush_pending(s.strm);
    }
    return last ? BS_FINISH_STARTED : BS_NEED_MORE;
  };
  var deflate_fast = (s, flush) => {
    let hash_head;
    let bflush;
    for (; ; ) {
      if (s.lookahead < MIN_LOOKAHEAD) {
        fill_window(s);
        if (s.lookahead < MIN_LOOKAHEAD && flush === 0) return BS_NEED_MORE;
        if (s.lookahead === 0) break;
      }
      hash_head = 0;
      if (s.lookahead >= MIN_MATCH) hash_head = INSERT_STRING(s, s.strstart);
      if (hash_head !== 0 && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) s.match_length = longest_match(s, hash_head);
      if (s.match_length >= MIN_MATCH) {
        bflush = _tr_tally(s, s.strstart - s.match_start, s.match_length - MIN_MATCH);
        s.lookahead -= s.match_length;
        if (s.match_length <= s.max_lazy_match && s.lookahead >= MIN_MATCH) {
          s.match_length--;
          do {
            s.strstart++;
            hash_head = INSERT_STRING(s, s.strstart);
          } while (--s.match_length !== 0);
          s.strstart++;
        } else {
          s.strstart += s.match_length;
          s.match_length = 0;
          if (s.legacy_hash) {
            s.ins_h = s.window[s.strstart];
            s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + 1]);
          }
        }
      } else {
        bflush = _tr_tally(s, 0, s.window[s.strstart]);
        s.lookahead--;
        s.strstart++;
      }
      if (bflush) {
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) return BS_NEED_MORE;
      }
    }
    s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
    if (flush === 4) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) return BS_FINISH_STARTED;
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) return BS_NEED_MORE;
    }
    return BS_BLOCK_DONE;
  };
  var deflate_slow = (s, flush) => {
    let hash_head;
    let bflush;
    let max_insert;
    for (; ; ) {
      if (s.lookahead < MIN_LOOKAHEAD) {
        fill_window(s);
        if (s.lookahead < MIN_LOOKAHEAD && flush === 0) return BS_NEED_MORE;
        if (s.lookahead === 0) break;
      }
      hash_head = 0;
      if (s.lookahead >= MIN_MATCH) hash_head = INSERT_STRING(s, s.strstart);
      s.prev_length = s.match_length;
      s.prev_match = s.match_start;
      s.match_length = MIN_MATCH - 1;
      if (hash_head !== 0 && s.prev_length < s.max_lazy_match && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) {
        s.match_length = longest_match(s, hash_head);
        if (s.match_length <= 5 && (s.strategy === 1 || s.match_length === MIN_MATCH && s.strstart - s.match_start > 4096)) s.match_length = MIN_MATCH - 1;
      }
      if (s.prev_length >= MIN_MATCH && s.match_length <= s.prev_length) {
        max_insert = s.strstart + s.lookahead - MIN_MATCH;
        bflush = _tr_tally(s, s.strstart - 1 - s.prev_match, s.prev_length - MIN_MATCH);
        s.lookahead -= s.prev_length - 1;
        s.prev_length -= 2;
        do
          if (++s.strstart <= max_insert) hash_head = INSERT_STRING(s, s.strstart);
        while (--s.prev_length !== 0);
        s.match_available = 0;
        s.match_length = MIN_MATCH - 1;
        s.strstart++;
        if (bflush) {
          flush_block_only(s, false);
          if (s.strm.avail_out === 0) return BS_NEED_MORE;
        }
      } else if (s.match_available) {
        bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);
        if (bflush)
          flush_block_only(s, false);
        s.strstart++;
        s.lookahead--;
        if (s.strm.avail_out === 0) return BS_NEED_MORE;
      } else {
        s.match_available = 1;
        s.strstart++;
        s.lookahead--;
      }
    }
    if (s.match_available) {
      bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);
      s.match_available = 0;
    }
    s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
    if (flush === 4) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) return BS_FINISH_STARTED;
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) return BS_NEED_MORE;
    }
    return BS_BLOCK_DONE;
  };
  var Config = class {
    constructor(good_length, max_lazy, nice_length, max_chain, func) {
      this.good_length = good_length;
      this.max_lazy = max_lazy;
      this.nice_length = nice_length;
      this.max_chain = max_chain;
      this.func = func;
    }
  };
  var configuration_table = [
    new Config(0, 0, 0, 0, deflate_stored),
    new Config(4, 4, 8, 4, deflate_fast),
    new Config(4, 5, 16, 8, deflate_fast),
    new Config(4, 6, 32, 32, deflate_fast),
    new Config(4, 4, 16, 16, deflate_slow),
    new Config(8, 16, 32, 32, deflate_slow),
    new Config(8, 16, 128, 128, deflate_slow),
    new Config(8, 32, 128, 256, deflate_slow),
    new Config(32, 128, 258, 1024, deflate_slow),
    new Config(32, 258, 258, 4096, deflate_slow)
  ];
  var BAD$1 = 16209;
  var TYPE$1 = 16191;
  function inflate_fast(strm, start) {
    let _in;
    let last;
    let _out;
    let beg;
    let end;
    let dmax;
    let wsize;
    let whave;
    let wnext;
    let s_window;
    let hold;
    let bits;
    let lcode;
    let dcode;
    let lmask;
    let dmask;
    let here;
    let op;
    let len;
    let dist;
    let from;
    let from_source;
    let input, output;
    const state = strm.state;
    _in = strm.next_in;
    input = strm.input;
    last = _in + (strm.avail_in - 5);
    _out = strm.next_out;
    output = strm.output;
    beg = _out - (start - strm.avail_out);
    end = _out + (strm.avail_out - 257);
    dmax = state.dmax;
    wsize = state.wsize;
    whave = state.whave;
    wnext = state.wnext;
    s_window = state.window;
    hold = state.hold;
    bits = state.bits;
    lcode = state.lencode;
    dcode = state.distcode;
    lmask = (1 << state.lenbits) - 1;
    dmask = (1 << state.distbits) - 1;
    top: do {
      if (bits < 15) {
        hold += input[_in++] << bits;
        bits += 8;
        hold += input[_in++] << bits;
        bits += 8;
      }
      here = lcode[hold & lmask];
      dolen: for (; ; ) {
        op = here >>> 24;
        hold >>>= op;
        bits -= op;
        op = here >>> 16 & 255;
        if (op === 0) output[_out++] = here & 65535;
        else if (op & 16) {
          len = here & 65535;
          op &= 15;
          if (op) {
            if (bits < op) {
              hold += input[_in++] << bits;
              bits += 8;
            }
            len += hold & (1 << op) - 1;
            hold >>>= op;
            bits -= op;
          }
          if (bits < 15) {
            hold += input[_in++] << bits;
            bits += 8;
            hold += input[_in++] << bits;
            bits += 8;
          }
          here = dcode[hold & dmask];
          dodist: for (; ; ) {
            op = here >>> 24;
            hold >>>= op;
            bits -= op;
            op = here >>> 16 & 255;
            if (op & 16) {
              dist = here & 65535;
              op &= 15;
              if (bits < op) {
                hold += input[_in++] << bits;
                bits += 8;
                if (bits < op) {
                  hold += input[_in++] << bits;
                  bits += 8;
                }
              }
              dist += hold & (1 << op) - 1;
              if (dist > dmax) {
                strm.msg = "invalid distance too far back";
                state.mode = BAD$1;
                break top;
              }
              hold >>>= op;
              bits -= op;
              op = _out - beg;
              if (dist > op) {
                op = dist - op;
                if (op > whave) {
                  if (state.sane) {
                    strm.msg = "invalid distance too far back";
                    state.mode = BAD$1;
                    break top;
                  }
                }
                from = 0;
                from_source = s_window;
                if (wnext === 0) {
                  from += wsize - op;
                  if (op < len) {
                    len -= op;
                    do
                      output[_out++] = s_window[from++];
                    while (--op);
                    from = _out - dist;
                    from_source = output;
                  }
                } else if (wnext < op) {
                  from += wsize + wnext - op;
                  op -= wnext;
                  if (op < len) {
                    len -= op;
                    do
                      output[_out++] = s_window[from++];
                    while (--op);
                    from = 0;
                    if (wnext < len) {
                      op = wnext;
                      len -= op;
                      do
                        output[_out++] = s_window[from++];
                      while (--op);
                      from = _out - dist;
                      from_source = output;
                    }
                  }
                } else {
                  from += wnext - op;
                  if (op < len) {
                    len -= op;
                    do
                      output[_out++] = s_window[from++];
                    while (--op);
                    from = _out - dist;
                    from_source = output;
                  }
                }
                while (len > 2) {
                  output[_out++] = from_source[from++];
                  output[_out++] = from_source[from++];
                  output[_out++] = from_source[from++];
                  len -= 3;
                }
                if (len) {
                  output[_out++] = from_source[from++];
                  if (len > 1) output[_out++] = from_source[from++];
                }
              } else {
                from = _out - dist;
                do {
                  output[_out++] = output[from++];
                  output[_out++] = output[from++];
                  output[_out++] = output[from++];
                  len -= 3;
                } while (len > 2);
                if (len) {
                  output[_out++] = output[from++];
                  if (len > 1) output[_out++] = output[from++];
                }
              }
            } else if ((op & 64) === 0) {
              here = dcode[(here & 65535) + (hold & (1 << op) - 1)];
              continue dodist;
            } else {
              strm.msg = "invalid distance code";
              state.mode = BAD$1;
              break top;
            }
            break;
          }
        } else if ((op & 64) === 0) {
          here = lcode[(here & 65535) + (hold & (1 << op) - 1)];
          continue dolen;
        } else if (op & 32) {
          state.mode = TYPE$1;
          break top;
        } else {
          strm.msg = "invalid literal/length code";
          state.mode = BAD$1;
          break top;
        }
        break;
      }
    } while (_in < last && _out < end);
    len = bits >> 3;
    _in -= len;
    bits -= len << 3;
    hold &= (1 << bits) - 1;
    strm.next_in = _in;
    strm.next_out = _out;
    strm.avail_in = _in < last ? 5 + (last - _in) : 5 - (_in - last);
    strm.avail_out = _out < end ? 257 + (end - _out) : 257 - (_out - end);
    state.hold = hold;
    state.bits = bits;
  }
  var MAXBITS = 15;
  var ENOUGH_LENS$1 = 852;
  var ENOUGH_DISTS$1 = 592;
  var CODES$1 = 0;
  var LENS$1 = 1;
  var DISTS$1 = 2;
  var lbase = new Uint16Array([
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    13,
    15,
    17,
    19,
    23,
    27,
    31,
    35,
    43,
    51,
    59,
    67,
    83,
    99,
    115,
    131,
    163,
    195,
    227,
    258,
    0,
    0
  ]);
  var lext = new Uint8Array([
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    17,
    17,
    17,
    17,
    18,
    18,
    18,
    18,
    19,
    19,
    19,
    19,
    20,
    20,
    20,
    20,
    21,
    21,
    21,
    21,
    16,
    199,
    75
  ]);
  var dbase = new Uint16Array([
    1,
    2,
    3,
    4,
    5,
    7,
    9,
    13,
    17,
    25,
    33,
    49,
    65,
    97,
    129,
    193,
    257,
    385,
    513,
    769,
    1025,
    1537,
    2049,
    3073,
    4097,
    6145,
    8193,
    12289,
    16385,
    24577,
    0,
    0
  ]);
  var dext = new Uint8Array([
    16,
    16,
    16,
    16,
    17,
    17,
    18,
    18,
    19,
    19,
    20,
    20,
    21,
    21,
    22,
    22,
    23,
    23,
    24,
    24,
    25,
    25,
    26,
    26,
    27,
    27,
    28,
    28,
    29,
    29,
    64,
    64
  ]);
  var inflate_table = (type, lens, lens_index, codes, table, table_index, work, opts) => {
    const bits = opts.bits;
    let len = 0;
    let sym = 0;
    let min = 0, max = 0;
    let root = 0;
    let curr = 0;
    let drop = 0;
    let left = 0;
    let used = 0;
    let huff = 0;
    let incr;
    let fill;
    let low;
    let mask;
    let next;
    let base = null;
    let match;
    const count = /* @__PURE__ */ new Uint16Array(16);
    const offs = /* @__PURE__ */ new Uint16Array(16);
    let extra = null;
    let here_bits, here_op, here_val;
    for (len = 0; len <= MAXBITS; len++) count[len] = 0;
    for (sym = 0; sym < codes; sym++) count[lens[lens_index + sym]]++;
    root = bits;
    for (max = MAXBITS; max >= 1; max--) if (count[max] !== 0) break;
    if (root > max) root = max;
    if (max === 0) {
      table[table_index++] = 20971520;
      table[table_index++] = 20971520;
      opts.bits = 1;
      return 0;
    }
    for (min = 1; min < max; min++) if (count[min] !== 0) break;
    if (root < min) root = min;
    left = 1;
    for (len = 1; len <= MAXBITS; len++) {
      left <<= 1;
      left -= count[len];
      if (left < 0) return -1;
    }
    if (left > 0 && (type === CODES$1 || max !== 1)) return -1;
    offs[1] = 0;
    for (len = 1; len < MAXBITS; len++) offs[len + 1] = offs[len] + count[len];
    for (sym = 0; sym < codes; sym++) if (lens[lens_index + sym] !== 0) work[offs[lens[lens_index + sym]]++] = sym;
    if (type === CODES$1) {
      base = extra = work;
      match = 20;
    } else if (type === LENS$1) {
      base = lbase;
      extra = lext;
      match = 257;
    } else {
      base = dbase;
      extra = dext;
      match = 0;
    }
    huff = 0;
    sym = 0;
    len = min;
    next = table_index;
    curr = root;
    drop = 0;
    low = -1;
    used = 1 << root;
    mask = used - 1;
    if (type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1) return 1;
    for (; ; ) {
      here_bits = len - drop;
      if (work[sym] + 1 < match) {
        here_op = 0;
        here_val = work[sym];
      } else if (work[sym] >= match) {
        here_op = extra[work[sym] - match];
        here_val = base[work[sym] - match];
      } else {
        here_op = 96;
        here_val = 0;
      }
      incr = 1 << len - drop;
      fill = 1 << curr;
      min = fill;
      do {
        fill -= incr;
        table[next + (huff >> drop) + fill] = here_bits << 24 | here_op << 16 | here_val | 0;
      } while (fill !== 0);
      incr = 1 << len - 1;
      while (huff & incr) incr >>= 1;
      if (incr !== 0) {
        huff &= incr - 1;
        huff += incr;
      } else huff = 0;
      sym++;
      if (--count[len] === 0) {
        if (len === max) break;
        len = lens[lens_index + work[sym]];
      }
      if (len > root && (huff & mask) !== low) {
        if (drop === 0) drop = root;
        next += min;
        curr = len - drop;
        left = 1 << curr;
        while (curr + drop < max) {
          left -= count[curr + drop];
          if (left <= 0) break;
          curr++;
          left <<= 1;
        }
        used += 1 << curr;
        if (type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1) return 1;
        low = huff & mask;
        table[low] = root << 24 | curr << 16 | next - table_index | 0;
      }
    }
    if (huff !== 0) table[next + huff] = len - drop << 24 | 4194304;
    opts.bits = root;
    return 0;
  };
  var CODES = 0;
  var LENS = 1;
  var DISTS = 2;
  var HEAD = 16180;
  var FLAGS = 16181;
  var TIME = 16182;
  var OS = 16183;
  var EXLEN = 16184;
  var EXTRA = 16185;
  var NAME = 16186;
  var COMMENT = 16187;
  var HCRC = 16188;
  var DICTID = 16189;
  var DICT = 16190;
  var TYPE = 16191;
  var TYPEDO = 16192;
  var STORED = 16193;
  var COPY_ = 16194;
  var COPY = 16195;
  var TABLE = 16196;
  var LENLENS = 16197;
  var CODELENS = 16198;
  var LEN_ = 16199;
  var LEN = 16200;
  var LENEXT = 16201;
  var DIST = 16202;
  var DISTEXT = 16203;
  var MATCH = 16204;
  var LIT = 16205;
  var CHECK = 16206;
  var LENGTH = 16207;
  var DONE = 16208;
  var BAD = 16209;
  var MEM = 16210;
  var SYNC = 16211;
  var ENOUGH_LENS = 852;
  var ENOUGH_DISTS = 592;
  var zswap32 = (q) => {
    return (q >>> 24 & 255) + (q >>> 8 & 65280) + ((q & 65280) << 8) + ((q & 255) << 24);
  };
  var InflateState = class {
    constructor() {
      this.strm = null;
      this.mode = 0;
      this.last = false;
      this.wrap = 0;
      this.havedict = false;
      this.flags = 0;
      this.dmax = 0;
      this.check = 0;
      this.total = 0;
      this.head = null;
      this.wbits = 0;
      this.wsize = 0;
      this.whave = 0;
      this.wnext = 0;
      this.window = null;
      this.hold = 0;
      this.bits = 0;
      this.length = 0;
      this.offset = 0;
      this.extra = 0;
      this.lencode = null;
      this.distcode = null;
      this.lenbits = 0;
      this.distbits = 0;
      this.ncode = 0;
      this.nlen = 0;
      this.ndist = 0;
      this.have = 0;
      this.next = null;
      this.lens = /* @__PURE__ */ new Uint16Array(320);
      this.work = /* @__PURE__ */ new Uint16Array(288);
      this.lendyn = null;
      this.distdyn = null;
      this.sane = 0;
      this.back = 0;
      this.was = 0;
    }
  };
  var inflateStateCheck = (strm) => {
    if (!strm) return 1;
    const state = strm.state;
    if (!state || state.strm !== strm || state.mode < HEAD || state.mode > SYNC) return 1;
    return 0;
  };
  var inflateResetKeep = (strm) => {
    if (inflateStateCheck(strm)) return -2;
    const state = strm.state;
    strm.total_in = strm.total_out = state.total = 0;
    strm.msg = "";
    if (state.wrap) strm.adler = state.wrap & 1;
    state.mode = HEAD;
    state.last = 0;
    state.havedict = 0;
    state.flags = -1;
    state.dmax = 32768;
    state.head = null;
    state.hold = 0;
    state.bits = 0;
    state.lencode = state.lendyn = new Int32Array(ENOUGH_LENS);
    state.distcode = state.distdyn = new Int32Array(ENOUGH_DISTS);
    state.sane = 1;
    state.back = -1;
    return 0;
  };
  var inflateReset = (strm) => {
    if (inflateStateCheck(strm)) return -2;
    const state = strm.state;
    state.wsize = 0;
    state.whave = 0;
    state.wnext = 0;
    return inflateResetKeep(strm);
  };
  var inflateReset2 = (strm, windowBits) => {
    let wrap;
    if (inflateStateCheck(strm)) return -2;
    const state = strm.state;
    if (windowBits < 0) {
      wrap = 0;
      windowBits = -windowBits;
    } else {
      wrap = (windowBits >> 4) + 5;
      if (windowBits < 48) windowBits &= 15;
    }
    if (windowBits && (windowBits < 8 || windowBits > 15)) return -2;
    if (state.window !== null && state.wbits !== windowBits) state.window = null;
    state.wrap = wrap;
    state.wbits = windowBits;
    return inflateReset(strm);
  };
  var inflateInit2 = (strm, windowBits) => {
    if (!strm) return -2;
    const state = new InflateState();
    strm.state = state;
    state.strm = strm;
    state.window = null;
    state.mode = HEAD;
    const ret = inflateReset2(strm, windowBits);
    if (ret !== 0) strm.state = null;
    return ret;
  };
  var virgin = true;
  var lenfix;
  var distfix;
  var fixedtables = (state) => {
    if (virgin) {
      lenfix = /* @__PURE__ */ new Int32Array(512);
      distfix = /* @__PURE__ */ new Int32Array(32);
      let sym = 0;
      while (sym < 144) state.lens[sym++] = 8;
      while (sym < 256) state.lens[sym++] = 9;
      while (sym < 280) state.lens[sym++] = 7;
      while (sym < 288) state.lens[sym++] = 8;
      inflate_table(LENS, state.lens, 0, 288, lenfix, 0, state.work, { bits: 9 });
      sym = 0;
      while (sym < 32) state.lens[sym++] = 5;
      inflate_table(DISTS, state.lens, 0, 32, distfix, 0, state.work, { bits: 5 });
      virgin = false;
    }
    state.lencode = lenfix;
    state.lenbits = 9;
    state.distcode = distfix;
    state.distbits = 5;
  };
  var updatewindow = (strm, src, end, copy) => {
    let dist;
    const state = strm.state;
    if (state.window === null) state.window = new Uint8Array(1 << state.wbits);
    if (state.wsize === 0) {
      state.wsize = 1 << state.wbits;
      state.wnext = 0;
      state.whave = 0;
    }
    if (copy >= state.wsize) {
      state.window.set(src.subarray(end - state.wsize, end), 0);
      state.wnext = 0;
      state.whave = state.wsize;
    } else {
      dist = state.wsize - state.wnext;
      if (dist > copy) dist = copy;
      state.window.set(src.subarray(end - copy, end - copy + dist), state.wnext);
      copy -= dist;
      if (copy) {
        state.window.set(src.subarray(end - copy, end), 0);
        state.wnext = copy;
        state.whave = state.wsize;
      } else {
        state.wnext += dist;
        if (state.wnext === state.wsize) state.wnext = 0;
        if (state.whave < state.wsize) state.whave += dist;
      }
    }
    return 0;
  };
  var inflate$1 = (strm, flush) => {
    let state;
    let input, output;
    let next;
    let put;
    let have, left;
    let hold;
    let bits;
    let _in, _out;
    let copy;
    let from;
    let from_source;
    let here = 0;
    let here_bits, here_op, here_val;
    let last_bits, last_op, last_val;
    let len;
    let ret;
    const hbuf = /* @__PURE__ */ new Uint8Array(4);
    let opts;
    let n;
    const order = new Uint8Array([
      16,
      17,
      18,
      0,
      8,
      7,
      9,
      6,
      10,
      5,
      11,
      4,
      12,
      3,
      13,
      2,
      14,
      1,
      15
    ]);
    if (inflateStateCheck(strm) || !strm.output || !strm.input && strm.avail_in !== 0) return -2;
    state = strm.state;
    if (state.mode === TYPE) state.mode = TYPEDO;
    put = strm.next_out;
    output = strm.output;
    left = strm.avail_out;
    next = strm.next_in;
    input = strm.input;
    have = strm.avail_in;
    hold = state.hold;
    bits = state.bits;
    _in = have;
    _out = left;
    ret = 0;
    inf_leave: for (; ; ) switch (state.mode) {
      case HEAD:
        if (state.wrap === 0) {
          state.mode = TYPEDO;
          break;
        }
        while (bits < 16) {
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        if (state.wrap & 2 && hold === 35615) {
          if (state.wbits === 0) state.wbits = 15;
          state.check = 0;
          hbuf[0] = hold & 255;
          hbuf[1] = hold >>> 8 & 255;
          state.check = crc32(state.check, hbuf, 2, 0);
          hold = 0;
          bits = 0;
          state.mode = FLAGS;
          break;
        }
        if (state.head) state.head.done = false;
        if (!(state.wrap & 1) || (((hold & 255) << 8) + (hold >> 8)) % 31) {
          strm.msg = "incorrect header check";
          state.mode = BAD;
          break;
        }
        if ((hold & 15) !== 8) {
          strm.msg = "unknown compression method";
          state.mode = BAD;
          break;
        }
        hold >>>= 4;
        bits -= 4;
        len = (hold & 15) + 8;
        if (state.wbits === 0) state.wbits = len;
        if (len > 15 || len > state.wbits) {
          strm.msg = "invalid window size";
          state.mode = BAD;
          break;
        }
        state.dmax = 1 << state.wbits;
        state.flags = 0;
        strm.adler = state.check = 1;
        state.mode = hold & 512 ? DICTID : TYPE;
        hold = 0;
        bits = 0;
        break;
      case FLAGS:
        while (bits < 16) {
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        state.flags = hold;
        if ((state.flags & 255) !== 8) {
          strm.msg = "unknown compression method";
          state.mode = BAD;
          break;
        }
        if (state.flags & 57344) {
          strm.msg = "unknown header flags set";
          state.mode = BAD;
          break;
        }
        if (state.head) state.head.text = hold >> 8 & 1;
        if (state.flags & 512 && state.wrap & 4) {
          hbuf[0] = hold & 255;
          hbuf[1] = hold >>> 8 & 255;
          state.check = crc32(state.check, hbuf, 2, 0);
        }
        hold = 0;
        bits = 0;
        state.mode = TIME;
      case TIME:
        while (bits < 32) {
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        if (state.head) state.head.time = hold >>> 0;
        if (state.flags & 512 && state.wrap & 4) {
          hbuf[0] = hold & 255;
          hbuf[1] = hold >>> 8 & 255;
          hbuf[2] = hold >>> 16 & 255;
          hbuf[3] = hold >>> 24 & 255;
          state.check = crc32(state.check, hbuf, 4, 0);
        }
        hold = 0;
        bits = 0;
        state.mode = OS;
      case OS:
        while (bits < 16) {
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        if (state.head) {
          state.head.xflags = hold & 255;
          state.head.os = hold >> 8;
        }
        if (state.flags & 512 && state.wrap & 4) {
          hbuf[0] = hold & 255;
          hbuf[1] = hold >>> 8 & 255;
          state.check = crc32(state.check, hbuf, 2, 0);
        }
        hold = 0;
        bits = 0;
        state.mode = EXLEN;
      case EXLEN:
        if (state.flags & 1024) {
          while (bits < 16) {
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.length = hold;
          if (state.head) state.head.extra_len = hold;
          if (state.flags & 512 && state.wrap & 4) {
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            state.check = crc32(state.check, hbuf, 2, 0);
          }
          hold = 0;
          bits = 0;
        } else if (state.head) state.head.extra = null;
        state.mode = EXTRA;
      case EXTRA:
        if (state.flags & 1024) {
          copy = state.length;
          if (copy > have) copy = have;
          if (copy) {
            if (state.head) {
              len = state.head.extra_len - state.length;
              if (!state.head.extra) state.head.extra = new Uint8Array(state.head.extra_len);
              state.head.extra.set(input.subarray(next, next + copy), len);
            }
            if (state.flags & 512 && state.wrap & 4) state.check = crc32(state.check, input, copy, next);
            have -= copy;
            next += copy;
            state.length -= copy;
          }
          if (state.length) break inf_leave;
        }
        state.length = 0;
        state.mode = NAME;
      case NAME:
        if (state.flags & 2048) {
          if (have === 0) break inf_leave;
          copy = 0;
          do {
            len = input[next + copy++];
            if (state.head && len && state.length < 65536) {
              state.head.name += String.fromCharCode(len);
              state.length++;
            }
          } while (len && copy < have);
          if (state.flags & 512 && state.wrap & 4) state.check = crc32(state.check, input, copy, next);
          have -= copy;
          next += copy;
          if (len) break inf_leave;
        } else if (state.head) state.head.name = null;
        state.length = 0;
        state.mode = COMMENT;
      case COMMENT:
        if (state.flags & 4096) {
          if (have === 0) break inf_leave;
          copy = 0;
          do {
            len = input[next + copy++];
            if (state.head && len && state.length < 65536) {
              state.head.comment += String.fromCharCode(len);
              state.length++;
            }
          } while (len && copy < have);
          if (state.flags & 512 && state.wrap & 4) state.check = crc32(state.check, input, copy, next);
          have -= copy;
          next += copy;
          if (len) break inf_leave;
        } else if (state.head) state.head.comment = null;
        state.mode = HCRC;
      case HCRC:
        if (state.flags & 512) {
          while (bits < 16) {
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (state.wrap & 4 && hold !== (state.check & 65535)) {
            strm.msg = "header crc mismatch";
            state.mode = BAD;
            break;
          }
          hold = 0;
          bits = 0;
        }
        if (state.head) {
          state.head.hcrc = state.flags >> 9 & 1;
          state.head.done = true;
        }
        strm.adler = state.check = 0;
        state.mode = TYPE;
        break;
      case DICTID:
        while (bits < 32) {
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        strm.adler = state.check = zswap32(hold);
        hold = 0;
        bits = 0;
        state.mode = DICT;
      case DICT:
        if (state.havedict === 0) {
          strm.next_out = put;
          strm.avail_out = left;
          strm.next_in = next;
          strm.avail_in = have;
          state.hold = hold;
          state.bits = bits;
          return 2;
        }
        strm.adler = state.check = 1;
        state.mode = TYPE;
      case TYPE:
        if (flush === 5 || flush === 6) break inf_leave;
      case TYPEDO:
        if (state.last) {
          hold >>>= bits & 7;
          bits -= bits & 7;
          state.mode = CHECK;
          break;
        }
        while (bits < 3) {
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        state.last = hold & 1;
        hold >>>= 1;
        bits -= 1;
        switch (hold & 3) {
          case 0:
            state.mode = STORED;
            break;
          case 1:
            fixedtables(state);
            state.mode = LEN_;
            if (flush === 6) {
              hold >>>= 2;
              bits -= 2;
              break inf_leave;
            }
            break;
          case 2:
            state.mode = TABLE;
            break;
          case 3:
            strm.msg = "invalid block type";
            state.mode = BAD;
        }
        hold >>>= 2;
        bits -= 2;
        break;
      case STORED:
        hold >>>= bits & 7;
        bits -= bits & 7;
        while (bits < 32) {
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        if ((hold & 65535) !== (hold >>> 16 ^ 65535)) {
          strm.msg = "invalid stored block lengths";
          state.mode = BAD;
          break;
        }
        state.length = hold & 65535;
        hold = 0;
        bits = 0;
        state.mode = COPY_;
        if (flush === 6) break inf_leave;
      case COPY_:
        state.mode = COPY;
      case COPY:
        copy = state.length;
        if (copy) {
          if (copy > have) copy = have;
          if (copy > left) copy = left;
          if (copy === 0) break inf_leave;
          output.set(input.subarray(next, next + copy), put);
          have -= copy;
          next += copy;
          left -= copy;
          put += copy;
          state.length -= copy;
          break;
        }
        state.mode = TYPE;
        break;
      case TABLE:
        while (bits < 14) {
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        state.nlen = (hold & 31) + 257;
        hold >>>= 5;
        bits -= 5;
        state.ndist = (hold & 31) + 1;
        hold >>>= 5;
        bits -= 5;
        state.ncode = (hold & 15) + 4;
        hold >>>= 4;
        bits -= 4;
        if (state.nlen > 286 || state.ndist > 30) {
          strm.msg = "too many length or distance symbols";
          state.mode = BAD;
          break;
        }
        state.have = 0;
        state.mode = LENLENS;
      case LENLENS:
        while (state.have < state.ncode) {
          while (bits < 3) {
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.lens[order[state.have++]] = hold & 7;
          hold >>>= 3;
          bits -= 3;
        }
        while (state.have < 19) state.lens[order[state.have++]] = 0;
        state.lencode = state.lendyn;
        state.lenbits = 7;
        opts = { bits: state.lenbits };
        ret = inflate_table(CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
        state.lenbits = opts.bits;
        if (ret) {
          strm.msg = "invalid code lengths set";
          state.mode = BAD;
          break;
        }
        state.have = 0;
        state.mode = CODELENS;
      case CODELENS:
        while (state.have < state.nlen + state.ndist) {
          for (; ; ) {
            here = state.lencode[hold & (1 << state.lenbits) - 1];
            here_bits = here >>> 24;
            here_op = here >>> 16 & 255;
            here_val = here & 65535;
            if (here_bits <= bits) break;
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (here_val < 16) {
            hold >>>= here_bits;
            bits -= here_bits;
            state.lens[state.have++] = here_val;
          } else {
            if (here_val === 16) {
              n = here_bits + 2;
              while (bits < n) {
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              hold >>>= here_bits;
              bits -= here_bits;
              if (state.have === 0) {
                strm.msg = "invalid bit length repeat";
                state.mode = BAD;
                break;
              }
              len = state.lens[state.have - 1];
              copy = 3 + (hold & 3);
              hold >>>= 2;
              bits -= 2;
            } else if (here_val === 17) {
              n = here_bits + 3;
              while (bits < n) {
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              hold >>>= here_bits;
              bits -= here_bits;
              len = 0;
              copy = 3 + (hold & 7);
              hold >>>= 3;
              bits -= 3;
            } else {
              n = here_bits + 7;
              while (bits < n) {
                if (have === 0) break inf_leave;
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              hold >>>= here_bits;
              bits -= here_bits;
              len = 0;
              copy = 11 + (hold & 127);
              hold >>>= 7;
              bits -= 7;
            }
            if (state.have + copy > state.nlen + state.ndist) {
              strm.msg = "invalid bit length repeat";
              state.mode = BAD;
              break;
            }
            while (copy--) state.lens[state.have++] = len;
          }
        }
        if (state.mode === BAD) break;
        if (state.lens[256] === 0) {
          strm.msg = "invalid code -- missing end-of-block";
          state.mode = BAD;
          break;
        }
        state.lenbits = 9;
        opts = { bits: state.lenbits };
        ret = inflate_table(LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
        state.lenbits = opts.bits;
        if (ret) {
          strm.msg = "invalid literal/lengths set";
          state.mode = BAD;
          break;
        }
        state.distbits = 6;
        state.distcode = state.distdyn;
        opts = { bits: state.distbits };
        ret = inflate_table(DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
        state.distbits = opts.bits;
        if (ret) {
          strm.msg = "invalid distances set";
          state.mode = BAD;
          break;
        }
        state.mode = LEN_;
        if (flush === 6) break inf_leave;
      case LEN_:
        state.mode = LEN;
      case LEN:
        if (have >= 6 && left >= 258) {
          strm.next_out = put;
          strm.avail_out = left;
          strm.next_in = next;
          strm.avail_in = have;
          state.hold = hold;
          state.bits = bits;
          inflate_fast(strm, _out);
          put = strm.next_out;
          output = strm.output;
          left = strm.avail_out;
          next = strm.next_in;
          input = strm.input;
          have = strm.avail_in;
          hold = state.hold;
          bits = state.bits;
          if (state.mode === TYPE) state.back = -1;
          break;
        }
        state.back = 0;
        for (; ; ) {
          here = state.lencode[hold & (1 << state.lenbits) - 1];
          here_bits = here >>> 24;
          here_op = here >>> 16 & 255;
          here_val = here & 65535;
          if (here_bits <= bits) break;
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        if (here_op && (here_op & 240) === 0) {
          last_bits = here_bits;
          last_op = here_op;
          last_val = here_val;
          for (; ; ) {
            here = state.lencode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
            here_bits = here >>> 24;
            here_op = here >>> 16 & 255;
            here_val = here & 65535;
            if (last_bits + here_bits <= bits) break;
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          hold >>>= last_bits;
          bits -= last_bits;
          state.back += last_bits;
        }
        hold >>>= here_bits;
        bits -= here_bits;
        state.back += here_bits;
        state.length = here_val;
        if (here_op === 0) {
          state.mode = LIT;
          break;
        }
        if (here_op & 32) {
          state.back = -1;
          state.mode = TYPE;
          break;
        }
        if (here_op & 64) {
          strm.msg = "invalid literal/length code";
          state.mode = BAD;
          break;
        }
        state.extra = here_op & 15;
        state.mode = LENEXT;
      case LENEXT:
        if (state.extra) {
          n = state.extra;
          while (bits < n) {
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.length += hold & (1 << state.extra) - 1;
          hold >>>= state.extra;
          bits -= state.extra;
          state.back += state.extra;
        }
        state.was = state.length;
        state.mode = DIST;
      case DIST:
        for (; ; ) {
          here = state.distcode[hold & (1 << state.distbits) - 1];
          here_bits = here >>> 24;
          here_op = here >>> 16 & 255;
          here_val = here & 65535;
          if (here_bits <= bits) break;
          if (have === 0) break inf_leave;
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        if ((here_op & 240) === 0) {
          last_bits = here_bits;
          last_op = here_op;
          last_val = here_val;
          for (; ; ) {
            here = state.distcode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
            here_bits = here >>> 24;
            here_op = here >>> 16 & 255;
            here_val = here & 65535;
            if (last_bits + here_bits <= bits) break;
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          hold >>>= last_bits;
          bits -= last_bits;
          state.back += last_bits;
        }
        hold >>>= here_bits;
        bits -= here_bits;
        state.back += here_bits;
        if (here_op & 64) {
          strm.msg = "invalid distance code";
          state.mode = BAD;
          break;
        }
        state.offset = here_val;
        state.extra = here_op & 15;
        state.mode = DISTEXT;
      case DISTEXT:
        if (state.extra) {
          n = state.extra;
          while (bits < n) {
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.offset += hold & (1 << state.extra) - 1;
          hold >>>= state.extra;
          bits -= state.extra;
          state.back += state.extra;
        }
        if (state.offset > state.dmax) {
          strm.msg = "invalid distance too far back";
          state.mode = BAD;
          break;
        }
        state.mode = MATCH;
      case MATCH:
        if (left === 0) break inf_leave;
        copy = _out - left;
        if (state.offset > copy) {
          copy = state.offset - copy;
          if (copy > state.whave) {
            if (state.sane) {
              strm.msg = "invalid distance too far back";
              state.mode = BAD;
              break;
            }
          }
          if (copy > state.wnext) {
            copy -= state.wnext;
            from = state.wsize - copy;
          } else from = state.wnext - copy;
          if (copy > state.length) copy = state.length;
          from_source = state.window;
        } else {
          from_source = output;
          from = put - state.offset;
          copy = state.length;
        }
        if (copy > left) copy = left;
        left -= copy;
        state.length -= copy;
        do
          output[put++] = from_source[from++];
        while (--copy);
        if (state.length === 0) state.mode = LEN;
        break;
      case LIT:
        if (left === 0) break inf_leave;
        output[put++] = state.length;
        left--;
        state.mode = LEN;
        break;
      case CHECK:
        if (state.wrap) {
          while (bits < 32) {
            if (have === 0) break inf_leave;
            have--;
            hold |= input[next++] << bits;
            bits += 8;
          }
          _out -= left;
          strm.total_out += _out;
          state.total += _out;
          if (state.wrap & 4 && _out) strm.adler = state.check = state.flags ? crc32(state.check, output, _out, put - _out) : adler32(state.check, output, _out, put - _out);
          _out = left;
          if (state.wrap & 4 && (state.flags ? hold : zswap32(hold)) !== state.check) {
            strm.msg = "incorrect data check";
            state.mode = BAD;
            break;
          }
          hold = 0;
          bits = 0;
        }
        state.mode = LENGTH;
      case LENGTH:
        if (state.wrap && state.flags) {
          while (bits < 32) {
            if (have === 0) break inf_leave;
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (state.wrap & 4 && hold !== (state.total & 4294967295)) {
            strm.msg = "incorrect length check";
            state.mode = BAD;
            break;
          }
          hold = 0;
          bits = 0;
        }
        state.mode = DONE;
      case DONE:
        ret = 1;
        break inf_leave;
      case BAD:
        ret = -3;
        break inf_leave;
      case MEM:
        return -4;
      case SYNC:
      default:
        return -2;
    }
    strm.next_out = put;
    strm.avail_out = left;
    strm.next_in = next;
    strm.avail_in = have;
    state.hold = hold;
    state.bits = bits;
    if (state.wsize || _out !== strm.avail_out && state.mode < BAD && (state.mode < CHECK || flush !== 4)) {
      if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) {
        state.mode = MEM;
        return -4;
      }
    }
    _in -= strm.avail_in;
    _out -= strm.avail_out;
    strm.total_in += _in;
    strm.total_out += _out;
    state.total += _out;
    if (state.wrap & 4 && _out) strm.adler = state.check = state.flags ? crc32(state.check, output, _out, strm.next_out - _out) : adler32(state.check, output, _out, strm.next_out - _out);
    strm.data_type = state.bits + (state.last ? 64 : 0) + (state.mode === TYPE ? 128 : 0) + (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
    if ((_in === 0 && _out === 0 || flush === 4) && ret === 0) ret = -5;
    return ret;
  };
  var inflateEnd = (strm) => {
    if (inflateStateCheck(strm)) return -2;
    let state = strm.state;
    if (state.window) state.window = null;
    strm.state = null;
    return 0;
  };
  var inflateSetDictionary = (strm, dictionary) => {
    const dictLength = dictionary.length;
    let state;
    let dictid;
    let ret;
    if (inflateStateCheck(strm)) return -2;
    state = strm.state;
    if (state.wrap !== 0 && state.mode !== DICT) return -2;
    if (state.mode === DICT) {
      dictid = 1;
      dictid = adler32(dictid, dictionary, dictLength, 0);
      if (dictid !== state.check) return -3;
    }
    ret = updatewindow(strm, dictionary, dictLength, dictLength);
    if (ret) {
      state.mode = MEM;
      return -4;
    }
    state.havedict = 1;
    return 0;
  };
  var ZStream = class {
    constructor() {
      this.input = null;
      this.next_in = 0;
      this.avail_in = 0;
      this.total_in = 0;
      this.output = null;
      this.next_out = 0;
      this.avail_out = 0;
      this.total_out = 0;
      this.msg = "";
      this.state = null;
      this.data_type = 2;
      this.adler = 0;
    }
  };
  var flattenChunks = (chunks) => {
    const result = new Uint8Array(chunks.reduce((len, chunk) => len + chunk.length, 0));
    let pos = 0;
    for (const chunk of chunks) {
      result.set(chunk, pos);
      pos += chunk.length;
    }
    return result;
  };
  var toString = Object.prototype.toString;
  var defaultOptions = {
    chunkSize: 1024 * 64,
    windowBits: 15,
    raw: false,
    dictionary: /* @__PURE__ */ new Uint8Array(0)
  };
  var Inflate = class {
    /**
    * Creates a new inflator instance with the specified params. Throws an
    * exception on bad params. See {@link InflateOptions} for the list of
    * supported options.
    *
    * By default, when no options are set, the deflate/gzip data format is
    * autodetected via the wrapper header.
    *
    * @example
    * ```javascript
    * import { Inflate } from 'pako'
    *
    * const chunk1 = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9])
    * const chunk2 = new Uint8Array([10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
    *
    * const inflate = new Inflate({ level: 3 })
    *
    * inflate.push(chunk1, false)
    * inflate.push(chunk2, true)  // true -> last chunk
    *
    * if (inflate.err) throw new Error(inflate.err)
    *
    * console.log(inflate.result)
    * ```
    */
    constructor(options = {}) {
      __publicField(this, "options");
      /**
      * Error code after inflate finishes. {@link Z_OK} on success.
      * Should be checked when broken data is possible.
      */
      __publicField(this, "err");
      /** Error message, if {@link Inflate.err} is not {@link Z_OK}. */
      __publicField(this, "msg");
      /**
      * `true` once the compressed stream has ended. A stream may end before the
      * caller's data does (trailing bytes), so check this to know when to stop
      * pushing - further {@link Inflate.push} calls are no-ops.
      */
      __publicField(this, "ended");
      __publicField(this, "started");
      /**
      * Chunks of output data, if {@link Inflate.onData} not overridden.
      * @internal
      */
      __publicField(this, "chunks");
      __publicField(this, "strm");
      /**
      * Uncompressed result, generated by default {@link Inflate.onData}
      * and {@link Inflate.onEnd} handlers. Filled after you push last chunk
      * (call {@link Inflate.push} with {@link Z_FINISH} / `true` param).
      */
      __publicField(this, "result");
      this.options = Object.assign({}, defaultOptions, options);
      const opt = this.options;
      if (opt.raw && opt.windowBits >= 0 && opt.windowBits < 16) {
        opt.windowBits = -opt.windowBits;
        if (opt.windowBits === 0) opt.windowBits = -15;
      }
      if (opt.windowBits >= 0 && opt.windowBits < 16 && !options.windowBits) opt.windowBits += 32;
      if (opt.windowBits > 15 && opt.windowBits < 48) {
        if ((opt.windowBits & 15) === 0) opt.windowBits |= 15;
      }
      this.err = 0;
      this.msg = "";
      this.ended = false;
      this.started = false;
      this.chunks = [];
      this.result = /* @__PURE__ */ new Uint8Array(0);
      this.strm = new ZStream();
      this.strm.avail_out = 0;
      let status = inflateInit2(this.strm, opt.windowBits);
      if (status !== 0) throw new Error(messages_default[status]);
      if (toString.call(opt.dictionary) === "[object ArrayBuffer]") opt.dictionary = new Uint8Array(opt.dictionary);
      const dictionary = opt.dictionary;
      if (opt.raw && dictionary.length) {
        status = inflateSetDictionary(this.strm, dictionary);
        if (status !== 0) throw new Error(messages_default[status]);
      }
    }
    /**
    * Sends input data to the inflate pipe, generating {@link Inflate.onData} calls
    * with new output chunks. Returns `true` on success. If end of stream is
    * detected, {@link Inflate.onEnd} will be called.
    *
    * `flush_mode` is not needed for normal operation, because end of stream
    * is detected automatically. Pass {@link Z_SYNC_FLUSH} to force the decoder
    * to emit all currently available output — handy when you need to decode
    * data frame-by-frame from a long-running stream.
    *
    * On failure, calls {@link Inflate.onEnd} with the error code and returns false.
    *
    * Once the stream has ended (a compressed stream may end before your data
    * does), further `push` calls are no-ops and return whether the decode
    * finished successfully. The final outcome is in {@link Inflate.result},
    * {@link Inflate.err} and {@link Inflate.msg}.
    *
    * @param flush_mode 0..6 for corresponding {@link Z_NO_FLUSH}..{@link Z_TREES}
    *   flush modes. See constants. Skipped or `false` means {@link Z_NO_FLUSH},
    *   `true` means {@link Z_FINISH}.
    *
    * @example
    * ```javascript
    * push(chunk, false) // push one of data chunks
    * ...
    * push(chunk, true)  // push last chunk
    * ```
    */
    push(data, flush_mode = false) {
      const strm = this.strm;
      const chunkSize = this.options.chunkSize;
      let status;
      let _flush_mode;
      let last_avail_out;
      if (this.ended) return this.err === 0;
      if (typeof flush_mode === "number") _flush_mode = flush_mode;
      else _flush_mode = flush_mode === true ? 4 : 0;
      if (toString.call(data) === "[object ArrayBuffer]") strm.input = new Uint8Array(data);
      else strm.input = data;
      strm.next_in = 0;
      strm.avail_in = strm.input.length;
      if (!this.started) {
        this.started = true;
        this.onStart(strm);
      }
      for (; ; ) {
        if (strm.avail_out === 0) {
          strm.output = new Uint8Array(chunkSize);
          strm.next_out = 0;
          strm.avail_out = chunkSize;
        }
        status = inflate$1(strm, _flush_mode);
        if (status === 2) {
          const dictionary = this.options.dictionary;
          if (dictionary.length) {
            status = inflateSetDictionary(strm, dictionary);
            if (status === 0) status = inflate$1(strm, _flush_mode);
            else if (status === -3) status = 2;
          }
        }
        while (strm.avail_in > 0 && status === 1 && strm.state.wrap & 2 && strm.state.flags !== 0 && strm.input[strm.next_in] !== 0) {
          inflateReset(strm);
          status = inflate$1(strm, _flush_mode);
        }
        if (status === -2 || status === -3 || status === 2 || status === -4) break;
        last_avail_out = strm.avail_out;
        if (strm.next_out) {
          if (strm.avail_out === 0 || status === 1 || _flush_mode > 0) {
            this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out));
            strm.avail_out = 0;
            strm.next_out = 0;
          }
        }
        if ((status === 0 || status === -5) && last_avail_out === 0) continue;
        if (status === 1) {
          status = inflateEnd(this.strm);
          break;
        }
        if (strm.avail_in === 0) {
          if (_flush_mode === 4) {
            status = inflateEnd(this.strm);
            if (status === 0) status = -5;
            break;
          }
          return true;
        }
      }
      this.err = status;
      this.msg = strm.msg || messages_default[status];
      this.ended = true;
      this.onEnd(status);
      return status === 0;
    }
    /**
    * Called once before the first low-level inflate call.
    *
    * Override this handler to attach low-level inflate state, for example to read
    * gzip header metadata:
    *
    * ```javascript
    * import { Inflate, GZheader, zlibInflateGetHeader } from 'pako'
    *
    * const inflator = new Inflate()
    *
    * inflator.onStart = function (strm) {
    *   this.header = new GZheader()
    *   zlibInflateGetHeader(strm, this.header)
    * }
    *
    * inflator.push(data, true)
    * console.log(inflator.header.name)
    * ```
    */
    onStart(strm) {
    }
    /**
    * By default, stores data blocks in the {@link Inflate.chunks} property and glues
    * them in {@link Inflate.onEnd}. Override this handler if you need another behaviour.
    *
    * @param chunk output data.
    */
    onData(chunk) {
      this.chunks.push(chunk);
    }
    /**
    * Called after you tell inflate that the input stream is
    * complete ({@link Z_FINISH}). By default, joins the collected {@link Inflate.chunks},
    * frees memory and fills the {@link Inflate.result} property.
    *
    * @param status inflate status. {@link Z_OK} on success, other if not.
    */
    onEnd(status) {
      if (status === 0) this.result = flattenChunks(this.chunks);
      this.chunks = [];
    }
  };
  function inflate(input, options = {}) {
    const inflator = new Inflate(options);
    inflator.push(input, true);
    if (inflator.err) throw new Error(inflator.msg);
    const result = inflator.result;
    return options.toText ? new TextDecoder().decode(result) : result;
  }

  // shims/zlib.mjs
  function gunzipSync(input) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    return import_buffer2.Buffer.from(inflate(bytes));
  }

  // ../AxureRP-return-rp/scripts/rp-records.mjs
  function readManifest(file) {
    const dataStart = 8 + file.readUInt32LE(4);
    if (file[8] !== 1)
      throw new Error("Unsupported manifest encoding");
    let p = 9;
    const varuint = () => {
      let value = 0, shift = 0, byte;
      do {
        if (p >= dataStart || shift > 28)
          throw new Error("Invalid manifest length");
        byte = file[p++];
        value += (byte & 127) * 2 ** shift;
        shift += 7;
      } while (byte & 128);
      return value;
    };
    const rawLength = varuint(), compressedLength = varuint(), end = p + compressedLength;
    if (end !== dataStart)
      throw new Error("Manifest extent mismatch");
    const out = Buffer.alloc(rawLength);
    let q = 0;
    const length = (initial) => {
      let result = initial, byte;
      if (initial === 15)
        do {
          if (p >= end)
            throw new Error("Truncated LZ4 length");
          byte = file[p++];
          result += byte;
        } while (byte === 255);
      return result;
    };
    while (p < end) {
      const token = file[p++], literals = length(token >> 4);
      if (p + literals > end || q + literals > out.length)
        throw new Error("Invalid LZ4 literal");
      file.copy(out, q, p, p + literals);
      p += literals;
      q += literals;
      if (p === end)
        break;
      if (p + 2 > end)
        throw new Error("Truncated LZ4 offset");
      const offset = file.readUInt16LE(p);
      p += 2;
      const count = length(token & 15) + 4;
      if (!offset || offset > q || q + count > out.length)
        throw new Error("Invalid LZ4 match");
      for (let i = 0; i < count; i++) {
        out[q] = out[q - offset];
        q++;
      }
    }
    if (q !== rawLength)
      throw new Error("Manifest decoded size mismatch");
    return { dataStart, value: JSON.parse(out.toString("utf8")) };
  }
  function parseRecord(raw) {
    if (raw.length < 32 || raw.readUInt32LE(20) !== 50001) {
      const root = raw.toString("utf8", 0, 100).match(/^<([A-Za-z][\w]*)/);
      if (!root)
        throw new Error("Not an Axure record or XML record");
      return { className: `xml:${root[1]}` };
    }
    const count = raw.readUInt32LE(28);
    const strings = [];
    let p = 32;
    for (let i = 0; i < count; i++) {
      if (p + 4 > raw.length)
        throw new Error(`Truncated string length at ${i}`);
      const n = raw.readUInt32LE(p);
      p += 4;
      if (p + n > raw.length)
        throw new Error(`Truncated string at ${i}`);
      strings.push(raw.toString("utf8", p, p + n));
      p += n;
    }
    return { className: strings[0], strings, payloadStart: p };
  }
  function readRecords(file) {
    const isRp = file[0] === 172 && file[1] === 239;
    const isBareStream = !isRp && file.length > 4 && file.readUInt32LE(4) > 0;
    if (!isRp && !isBareStream)
      throw new Error("Not an Axure .rp / .rplib file");
    const records = [];
    for (let offset = isRp ? 15 : 0; offset + 18 <= file.length; offset++) {
      if (file[offset] !== 31 || file[offset + 1] !== 139 || file[offset + 2] !== 8)
        continue;
      const compressedSize = file.readUInt32LE(offset - 4);
      if (compressedSize < 18 || offset + compressedSize > file.length)
        continue;
      let raw;
      try {
        raw = gunzipSync(file.subarray(offset, offset + compressedSize));
      } catch {
        continue;
      }
      let parsed;
      try {
        parsed = parseRecord(raw);
      } catch {
        continue;
      }
      records.push({ index: records.length, offset, compressedSize, raw, ...parsed });
      offset += compressedSize - 1;
    }
    return records;
  }

  // ../AxureRP-return-rp/scripts/parse-payload.mjs
  init_prelude();
  var import_meta = {};
  function parsePayload(record) {
    const buf = record.raw.subarray(record.payloadStart), nodes = [], objects = /* @__PURE__ */ new Map();
    let p = 0;
    const u32 = () => {
      const n = buf.readUInt32LE(p);
      p += 4;
      return n;
    };
    const val = () => {
      const start = p, tag = u32(), n = { start, tag };
      nodes.push(n);
      switch (tag) {
        case 1:
          n.entries = Array.from({ length: u32() }, () => [val(), val()]);
          break;
        case 2:
          n.items = Array.from({ length: u32() }, () => val());
          break;
        // 0x14 与 0x11/0x12/0x16 同类：单 u32 的值/引用（Axure:Page 里 start/end-diagram-object 用它，
        // 见 research-rp/round4/rp-read-tag14-repro.mjs 的字节证据）。
        case 3:
        case 15:
        case 18:
        case 5:
        case 8:
        case 17:
        case 20:
        case 22:
          n.value = u32();
          break;
        case 4: {
          const size = u32();
          n.value = buf.subarray(p, p + size).toString("base64");
          p += size;
          break;
        }
        case 6:
          n.rawNumber = buf.subarray(p, p + 8).toString("hex");
          n.value = buf.readDoubleLE(p);
          p += 8;
          break;
        case 9:
          n.id = u32();
          n.classIndex = u32();
          n.className = record.strings[n.classIndex - 1];
          n.body = val();
          objects.set(n.id, n);
          break;
        case 16:
        case 19:
          n.values = [u32(), u32()];
          break;
        case 25:
          n.value = !!buf[p++];
          break;
        // 26/28 是无载荷尾部标记。注意 0x1e(30) 是 GUID 列表、有载荷，不能和它们合并。
        case 26:
        case 28:
          break;
        case 26:
        case 28:
          break;
        case 29:
          n.value = buf.subarray(p, p + 8).toString("hex");
          p += 8;
          break;
        case 30: {
          const count = u32();
          n.values = Array.from({ length: count }, () => {
            const b = buf.subarray(p, p + 16);
            p += 16;
            return b.toString("hex");
          });
          break;
        }
        default:
          throw new Error(`Unknown tag 0x${tag.toString(16)} at ${start}; last nodes ${JSON.stringify(nodes.slice(-6))}`);
      }
      n.end = p;
      if (tag === 8)
        n.text = record.strings[n.value - 1];
      return n;
    };
    const roots = [];
    try {
      while (p < buf.length)
        roots.push(val());
    } catch (e) {
      throw new Error(e.message + "; context " + JSON.stringify(nodes.slice(-5)));
    }
    return { roots, nodes, objects, bytes: buf.length };
  }
  if (process.argv[1] === fileURLToPath(import_meta.url)) {
    const rs = readRecords(readFileSync(process.argv[2]));
    for (const r of rs.filter((r2) => r2.strings))
      try {
        const p = parsePayload(r);
        console.log(r.className, p.bytes, "OK", p.nodes.length, "nodes", p.objects.size, "objects");
      } catch (e) {
        console.error(r.className, e.message);
      }
  }
  function field(map, name) {
    return map.entries?.find(([k]) => k.text === name)?.[1];
  }
  function walkNodes(roots, visit) {
    for (const n of roots) {
      visit(n);
      if (n.entries)
        for (const pair of n.entries)
          walkNodes(pair, visit);
      if (n.items)
        walkNodes(n.items, visit);
      if (n.body)
        walkNodes([n.body], visit);
    }
  }

  // ../AxureRP-return-rp/scripts/ix-actions.mjs
  init_prelude();

  // ../AxureRP-return-rp/scripts/runtime-expr.mjs
  init_prelude();

  // shims/path.mjs
  init_prelude();
  function join(...parts) {
    return parts.filter(Boolean).join("/");
  }

  // ../AxureRP-return-rp/scripts/version.mjs
  init_prelude();

  // shims/child_process.mjs
  init_prelude();

  // shims/os.mjs
  init_prelude();
  function homedir() {
    return "/";
  }

  // ../AxureRP-return-rp/scripts/version.mjs
  var MAGIC0 = 172;
  var MAGIC1 = 239;
  function spec(version) {
    const v = Number(version);
    const table = {
      9: {
        version: 9,
        label: "Axure RP 9",
        appPath: process.env.AXURE_APP_RP9 || "/Applications/Axure RP 9.app",
        bundleId: process.env.AXURE_BUNDLE_RP9 || "com.axure.AxureRP9",
        processName: "Axure RP 9",
        templateEnv: "AXURE_BLANK_TEMPLATE_RP9",
        defaultTemplate: join(homedir(), "Library/Application Support/zee-axure/templates/axure-rp9-blank.rp")
      },
      11: {
        version: 11,
        label: "Axure RP 11",
        appPath: process.env.AXURE_APP_RP11 || "/Applications/Axure RP 11.app",
        bundleId: process.env.AXURE_BUNDLE_RP11 || "com.axure.AxureRP11",
        processName: "Axure RP 11",
        templateEnv: "AXURE_BLANK_TEMPLATE_RP11",
        defaultTemplate: join(homedir(), "Library/Application Support/zee-axure/templates/axure-rp11-blank.rp")
      }
    };
    const found = table[v];
    if (!found) {
      throw new Error(`Unsupported Axure version ${JSON.stringify(version)}. Supported: ${Object.keys(table).join(", ")}`);
    }
    return found;
  }
  function versionLabel(version) {
    return spec(version).label;
  }
  function detectFileVersion(file) {
    if (!file || file.length < 8)
      throw new Error("Not an Axure .rp container: too short");
    if (file[0] !== MAGIC0 || file[1] !== MAGIC1) {
      throw new Error(`Not an Axure .rp container: magic ${file[0]?.toString(16)} ${file[1]?.toString(16)} != ac ef`);
    }
    const version = file.readUInt16LE(2);
    spec(version);
    return version;
  }

  // ../AxureRP-return-rp/scripts/version-fields.mjs
  init_prelude();

  // ../AxureRP-return-rp/scripts/version-adapt.mjs
  init_prelude();

  // ../AxureRP-return-rp/scripts/ix-actions.mjs
  var FCALL_SPECS = {
    GetWidgetText: { arity: 1, paramTypes: ["widgetPath"] },
    GetWidgetValueLength: { arity: 1, paramTypes: ["widgetPath"] },
    GetWidgetVisibility: { arity: 1, paramTypes: ["widgetPath"] },
    GetWidgetRectangles: { arity: 1, paramTypes: ["widgetPath"] },
    GetGlobalVariableValue: { arity: 1, paramTypes: ["globalVariable"] },
    GetGlobalVariableLength: { arity: 1, paramTypes: ["globalVariable"] },
    SetGlobalVariableValue: { arity: 2, paramTypes: ["globalVariable", "scalar"] },
    IsValueAlpha: { arity: 1, paramTypes: ["scalar"] },
    IsValueNumeric: { arity: 1, paramTypes: ["scalar"] },
    IsValueAlphaNumeric: { arity: 1, paramTypes: ["scalar"] },
    IsValueNotAlpha: { arity: 1, paramTypes: ["scalar"] },
    IsValueNotNumeric: { arity: 1, paramTypes: ["scalar"] },
    IsValueNotAlphaNumeric: { arity: 1, paramTypes: ["scalar"] },
    ToLowerCase: { arity: 1, paramTypes: ["scalar"] },
    // 事件派生：0 参（事件由求值器自动追加）
    GetKeyPressed: { arity: 0, paramTypes: [] },
    GetAdaptiveView: { arity: 0, paramTypes: [] },
    // 事件派生：2 个矩形表达式
    IsOver: { arity: 2, paramTypes: ["scalar", "scalar"] },
    IsEntering: { arity: 2, paramTypes: ["scalar", "scalar"] },
    IsLeaving: { arity: 2, paramTypes: ["scalar", "scalar"] },
    IsNotOver: { arity: 2, paramTypes: ["scalar", "scalar"] },
    // RP 11 专属：两版运行时函数表不同（RP11 的 expr.js 有，RP9 没有）。
    //   GetErrorState(ids)            → $ax('#'+ids[0]).error()   形状同 GetCheckState（已验）
    //   SetErrorState(elementIds, value) → value 取 'toggle' / 真值 / 'false'
    GetErrorState: { arity: 1, paramTypes: ["widgetPath"] },
    SetErrorState: { arity: 2, paramTypes: ["widgetPath", "scalar"] },
    GetCheckState: { arity: 1, paramTypes: ["widgetPath"] },
    GetDisabledState: { arity: 1, paramTypes: ["widgetPath"] },
    GetSelectedOption: { arity: 1, paramTypes: ["widgetPath"] },
    GetPanelState: { arity: 1, paramTypes: ["widgetPath"] },
    GetFocusedWidgetText: { arity: 0, paramTypes: [] },
    GetCursorRectangles: { arity: 0, paramTypes: [] },
    ValueContains: { arity: 2, paramTypes: ["scalar", "scalar"] },
    ValueNotContains: { arity: 2, paramTypes: ["scalar", "scalar"] },
    IsValueOneOf: { arity: 2, paramTypes: ["scalar", "optionSet"] },
    IsValueNotOneOf: { arity: 2, paramTypes: ["scalar", "optionSet"] }
  };
  var FCALL_ARITIES = Object.fromEntries(Object.entries(FCALL_SPECS).map(([k, v]) => [k, v.arity]));
  var EVENTS = {
    OnClick: 16,
    OnDoubleClick: 17,
    OnMouseOver: 18,
    OnMouseMove: 19,
    OnMouseOut: 20,
    OnMouseDown: 21,
    OnMouseUp: 22,
    OnKeyDown: 32,
    OnKeyUp: 33,
    OnFocus: 48,
    OnLostFocus: 49,
    OnTextChange: 50,
    OnSelectionChange: 51,
    OnSelectedChange: 52,
    OnSelect: 53,
    OnUnselect: 54,
    OnErrorSet: 55,
    OnErrorRemoved: 56,
    OnSwipeLeft: 256,
    OnSwipeRight: 257,
    OnSwipeUp: 258,
    OnSwipeDown: 259,
    OnDragStart: 272,
    OnDrag: 273,
    OnDragDrop: 274,
    OnMove: 275,
    OnShow: 276,
    OnHide: 277,
    OnPanelStateChange: 278,
    OnRotate: 279,
    OnLoad: 288,
    OnItemLoad: 289,
    OnItemResize: 290,
    OnBeforeItemLoad: 291,
    Raised: 304,
    OnPageLoad: 320,
    OnResize: 321,
    OnScroll: 322,
    OnContextMenu: 323,
    OnScrollDown: 324,
    OnScrollUp: 325,
    OnMouseHover: 336,
    OnLongClick: 337,
    OnAdaptiveViewChange: 338,
    Variable: 352
  };

  // ../AxureRP-return-rp/scripts/rp-read.mjs
  var import_meta2 = {};
  var DOA = { POSITION: 3221225573, SIZE: 3221225577 };
  var EVENT_NAMES = new Map(Object.entries(EVENTS).map(([name, type]) => [type, name]));
  var eventName = (type) => EVENT_NAMES.get(type) ?? `Event(${type})`;
  function unguidKey(key) {
    const b = Buffer.from(key, "hex");
    if (b.length !== 16)
      return key;
    return Buffer.concat([b.subarray(0, 4).reverse(), b.subarray(4, 6).reverse(), b.subarray(6, 8).reverse(), b.subarray(8)]).toString("hex");
  }
  var guidsOf = (graph) => graph?.roots?.find((n) => n.tag === 30)?.values ?? [];
  var strOf = (node) => node && node.tag === 8 ? node.text : void 0;
  var intOf = (node) => node === void 0 || node === null ? void 0 : node.value;
  var pairValues = (node) => node && Array.isArray(node.values) ? node.values : null;
  var isWidget = (o) => o.className.startsWith("Axure:DiagramObject:") || o.className === "Axure:Repeater";
  var shortType = (className) => className.replace(/^Axure:(DiagramObject:)?/, "") || className;
  function geometryOf(graph, widget) {
    const style = graph.objects.get(field(widget.body, "MyStyle")?.value);
    const out = { x: null, y: null, w: null, h: null };
    for (const item of field(style?.body ?? {}, "PropList")?.items ?? []) {
      const name = intOf(field(item, "DOAName"));
      const value = field(item, "Value");
      if (!value || value.tag !== 1)
        continue;
      const get = (key) => intOf(field(value, key));
      if (name === DOA.POSITION) {
        out.x = get("X");
        out.y = get("Y");
      }
      if (name === DOA.SIZE) {
        out.w = get("Width");
        out.h = get("Height");
      }
    }
    return out;
  }
  function textOf(node) {
    if (!node)
      return void 0;
    const direct = node.entries?.find(([key, value]) => key.text === "text" && value.tag === 8)?.[1];
    if (direct)
      return direct.text;
    const parts = [];
    walkNodes([node], (n) => {
      if (n.tag !== 1 || !n.entries)
        return;
      for (const [key, value] of n.entries) {
        if (key.text === "Text" && value.tag === 8 && value.text)
          parts.push(value.text);
      }
    });
    return parts.join("") || void 0;
  }
  var widgetName = (widget) => strOf(field(field(widget.body, "name-block") ?? {}, "text")) ?? "";
  function vectorOf(widget) {
    if (widget.className !== "Axure:DiagramObject:VectorShape")
      return null;
    const shapeVal = intOf(field(widget.body, "Shape"));
    const cpList = field(widget.body, "ControlPoints")?.items ?? [];
    if (!shapeVal && !cpList.length)
      return null;
    const readXY = (node) => ({
      X: intOf(field(node ?? {}, "X")),
      Y: intOf(field(node ?? {}, "Y"))
    });
    const controlPoints = cpList.map((subpath) => (subpath.items ?? []).map((cp) => ({
      Path: readXY(field(cp, "Path")),
      LowerHandle: readXY(field(cp, "LowerHandle")),
      HigherHandle: readXY(field(cp, "HigherHandle")),
      HigherSegmentExists: Boolean(intOf(field(cp, "HigherSegmentExists")))
    })));
    return {
      shape: shapeVal ?? 0,
      controlPoints
    };
  }
  function caseCondition(graph, kase) {
    const ref = field(kase.body, "Condition");
    const nullId = guidsOf(graph).indexOf("00000000000000000000000000000000") + 1;
    if (!ref)
      return { hasCondition: null, conditionHash: null };
    if (nullId && ref.value === nullId)
      return { hasCondition: false, conditionHash: null };
    const seen = /* @__PURE__ */ new Set();
    const snapshot = (node) => {
      if (!node)
        return null;
      if (node.tag === 3) {
        const obj = graph.objects.get(node.value);
        if (!obj)
          return { ref: guidsOf(graph)[node.value - 1] ?? node.value };
        if (seen.has(obj.id))
          return { cycle: obj.className };
        seen.add(obj.id);
        const value = { className: obj.className, body: snapshot(obj.body) };
        seen.delete(obj.id);
        return value;
      }
      if (node.entries)
        return { tag: node.tag, entries: node.entries.map(([k, v]) => [snapshot(k), snapshot(v)]) };
      if (node.items)
        return { tag: node.tag, items: node.items.map(snapshot) };
      return { tag: node.tag, text: node.text, value: node.value, values: node.values };
    };
    return { hasCondition: true, conditionHash: createHash("sha256").update(JSON.stringify(snapshot(ref))).digest("hex") };
  }
  function readInteractions(graph, mapNode, version, widgetsByGuid = null) {
    const results = [];
    if (!mapNode)
      return results;
    const nodeTable = field(mapNode.body, "node-table");
    const target = (id) => {
      const entry = nodeTable?.entries?.find(([key]) => key.value === id);
      return entry ? graph.objects.get(entry[1].value) : void 0;
    };
    const tree = graph.objects.get(field(mapNode.body, "tree")?.value);
    const childrenOf = (obj) => (field(obj?.body ?? {}, "children")?.items ?? []).map((item) => graph.objects.get(item.value)).filter(Boolean);
    for (const eventNode of childrenOf(tree)) {
      const event = target(eventNode.id);
      if (!event || event.className !== "Axure:InteractionEvent")
        continue;
      const cases = [];
      for (const caseNode of childrenOf(eventNode)) {
        const kase = target(caseNode.id);
        if (!kase)
          continue;
        const actions = childrenOf(caseNode).map((actionNode) => target(actionNode.id)).filter(Boolean).map((action) => describeAction(graph, action, version, widgetsByGuid));
        cases.push({
          description: strOf(field(kase.body, "Description")) ?? "",
          disabled: field(kase.body, "Disabled")?.value === true,
          ...caseCondition(graph, kase),
          isNewIfGroup: field(kase.body, "IsNewIfGroup")?.value === true,
          actions
        });
      }
      results.push({
        event: eventName(intOf(field(event.body, "event-type"))),
        eventType: intOf(field(event.body, "event-type")),
        disabled: field(event.body, "Disabled")?.value === true,
        cases
      });
    }
    return results;
  }
  function annotationText(node) {
    const parts = [];
    const visit = (n) => {
      if (!n || typeof n !== "object")
        return;
      if (n.tag === 8) {
        if (n.text)
          parts.push(n.text);
        return;
      }
      if (Array.isArray(n.entries)) {
        for (const [, value] of n.entries)
          visit(value);
        return;
      }
      if (Array.isArray(n.items)) {
        for (const item of n.items)
          visit(item);
        return;
      }
      if (n.tag !== 3 && typeof n.value === "number")
        parts.push(String(n.value));
    };
    visit(node);
    return parts.join("");
  }
  function annotationKey(node) {
    if (!node || typeof node !== "object")
      return "";
    if (node.tag !== 8 && typeof node.value === "number")
      return `#${node.value}`;
    return annotationText(node);
  }
  function annotationPairs(node) {
    const pairs = [];
    const push = (key, value) => {
      if (key && value)
        pairs.push([key, value]);
    };
    if (Array.isArray(node?.entries))
      for (const [k, v] of node.entries)
        push(k, v);
    for (const item of node?.items ?? []) {
      if (Array.isArray(item?.entries)) {
        for (const [k, v] of item.entries)
          push(k, v);
        continue;
      }
      if (Array.isArray(item?.values) && item.values.length >= 2)
        push({ tag: 5, value: item.values[0] }, { tag: 5, value: item.values[1] });
      else if (item?.tag === 9 && item.body)
        for (const [k, v] of annotationPairs(item.body))
          push(k, v);
    }
    return pairs;
  }
  function annotationOwners(graph, body) {
    const ids = [];
    const guids = guidsOf(graph);
    const push = (value) => {
      if (typeof value === "number" && Number.isFinite(value) && value > 0 && !ids.includes(value))
        ids.push(value);
    };
    const take = (node) => {
      if (!node || typeof node !== "object")
        return false;
      if (node.tag === 8) {
        const hint = String(node.text ?? "").trim().toLowerCase();
        if (/^[0-9a-f]{32}$/.test(hint)) {
          const i = guids.findIndex((g) => String(g).toLowerCase() === hint);
          if (i >= 0) {
            push(i + 1);
            return true;
          }
          return false;
        }
        if (/^\d+$/.test(hint)) {
          push(Number(hint));
          return true;
        }
        return false;
      }
      if (Array.isArray(node.values) && node.values.length) {
        let hit = false;
        for (const v of node.values)
          if (typeof v === "number" && v > 0) {
            push(v);
            hit = true;
          }
        return hit;
      }
      if (typeof node.value === "number") {
        push(node.value);
        return node.value > 0;
      }
      return false;
    };
    if (!take(field(body, "OwnerId"))) {
      for (const item of field(body, "AnnLinkList")?.items ?? []) {
        if (take(item))
          continue;
        if (Array.isArray(item?.entries)) {
          for (const [, v] of item.entries)
            if (take(v))
              break;
        }
      }
    }
    return ids;
  }
  function readAnnotations(graph) {
    const index = /* @__PURE__ */ new Map();
    for (const object of graph?.objects?.values() ?? []) {
      if (object.className !== "Axure:Annotation")
        continue;
      const body = object.body ?? {};
      const labelByKey = /* @__PURE__ */ new Map();
      for (const [k, v] of annotationPairs(field(body, "property-name-id-to-name-text"))) {
        const key = annotationKey(k).trim();
        const label = annotationText(v).trim();
        if (key && label)
          labelByKey.set(key, label);
      }
      const notes = [];
      for (const [k, v] of annotationPairs(field(body, "property-name-id-to-value"))) {
        const text = annotationText(v).trim();
        if (!text)
          continue;
        const key = annotationKey(k).trim();
        const label = (labelByKey.get(key) || "").trim() || (key && !key.startsWith("#") ? key : "\u6279\u6CE8");
        notes.push({ field: label, value: text });
      }
      if (!notes.length) {
        for (const [k, v] of annotationPairs(field(body, "StaticFields"))) {
          const text = annotationText(v).trim();
          if (text)
            notes.push({ field: annotationText(k).trim() || "\u6279\u6CE8", value: text });
        }
      }
      if (!notes.length)
        continue;
      for (const id of annotationOwners(graph, body)) {
        if (!index.has(id))
          index.set(id, []);
        index.get(id).push(...notes);
      }
    }
    return index;
  }
  function describeAction(graph, action, version = 11, widgetsByGuid = null) {
    const disabled = field(action.body, "Disabled")?.value === true;
    const resolveWidget = (id) => {
      if (id === void 0 || id === null)
        return void 0;
      const local = graph.objects.get(id);
      if (local)
        return local;
      const guid = guidsOf(graph)[id - 1];
      return guid ? widgetsByGuid?.get(guid) : void 0;
    };
    const resolveStringLiteral = (litObj) => {
      if (!litObj?.body)
        return void 0;
      let raw = strOf(field(litObj.body, "value"));
      if (typeof raw !== "string")
        return raw;
      const scopeField = field(litObj.body, "scope");
      if (scopeField?.entries?.length) {
        for (const [kNode, vNode] of scopeField.entries) {
          const alias = strOf(kNode);
          if (!alias)
            continue;
          const exprObj = graph.objects.get(vNode?.value);
          if (!exprObj?.body)
            continue;
          let replacement = null;
          if (exprObj.className === "Axure:Expr:FCall") {
            const fnName = strOf(field(exprObj.body, "function-name"));
            const callArgs = field(exprObj.body, "args")?.items ?? [];
            if (fnName === "GetGlobalVariableValue") {
              const gv = graph.objects.get(callArgs[0]?.value);
              const vName = strOf(field(gv?.body ?? {}, "variable-name"));
              if (vName)
                replacement = `var.${vName}`;
            } else if (fnName === "GetWidgetText") {
              const pl = graph.objects.get(callArgs[0]?.value);
              const pObj = graph.objects.get(field(pl?.body ?? {}, "value")?.value);
              const wId = field(pObj?.body ?? {}, "object-id")?.value;
              const wTarget = resolveWidget(wId);
              const wName = wTarget ? widgetName(wTarget) : null;
              if (wName)
                replacement = `@${wName}`;
            }
          } else if (exprObj.className === "Axure:Expr:StringLiteral") {
            const sVal = strOf(field(exprObj.body, "value"));
            if (typeof sVal === "string")
              replacement = JSON.stringify(sVal);
          }
          if (replacement) {
            raw = raw.replace(new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}\\b`, "g"), replacement);
          }
        }
      }
      return raw;
    };
    const literal = (node) => {
      if (!node)
        return void 0;
      if (node.tag === 8)
        return node.text;
      return resolveStringLiteral(graph.objects.get(node.value));
    };
    const targets = (keys) => {
      const names = [], seen = /* @__PURE__ */ new Set();
      for (const key of keys) {
        for (const item of field(action.body, key)?.items ?? []) {
          const path = graph.objects.get(item.value);
          if (!path)
            continue;
          const id = field(path.body, "object-id")?.value;
          if (seen.has(id))
            continue;
          seen.add(id);
          const widget = resolveWidget(id);
          names.push(widget ? widgetName(widget) || `${shortType(widget.className)}#${widget.id}` : `#${id}`);
        }
      }
      return names;
    };
    const info = (key) => {
      const first = field(action.body, key)?.items?.[0];
      return first ? graph.objects.get(first.value) : void 0;
    };
    const bodyOf = (key) => info(key)?.body ?? {};
    const class_ = action.className.replace(/^Axure:/, "");
    let type = class_, human = class_;
    switch (class_) {
      case "InteractionLinkWindowAction": {
        const target = graph.objects.get(field(action.body, "target")?.value);
        const targetType = intOf(field(target?.body ?? {}, "target-type"));
        const value = literal(field(target?.body ?? {}, "target-literal"));
        const window_ = intOf(field(action.body, "link-type")) === 2 ? "\u65B0\u7A97\u53E3" : "\u5F53\u524D\u7A97\u53E3";
        type = "link";
        human = targetType === 1 ? `\u6253\u5F00\u9875\u9762\u300C${value}\u300D\uFF08${window_}\uFF09` : targetType === 2 ? "\u5237\u65B0\u5F53\u524D\u9875\u9762" : targetType === 3 ? "\u8FD4\u56DE\u4E0A\u4E00\u9875" : `\u6253\u5F00\u94FE\u63A5 ${value}\uFF08${window_}\uFF09`;
        break;
      }
      case "InteractionFadeWidgetAction": {
        const fade = bodyOf("FadeInfos");
        const kind = intOf(field(fade, "fade-action-type"));
        const duration = intOf(field(fade, "duration"));
        const showType = intOf(field(fade, "show-type"));
        type = kind === 1 ? "show" : kind === 0 ? "hide" : "toggle";
        const verb = kind === 1 ? "\u663E\u793A" : kind === 0 ? "\u9690\u85CF" : "\u5207\u6362\u663E\u793A";
        const where = showType === 1 ? "\uFF0C\u7F6E\u4E8E\u9876\u5C42" : showType === 2 ? "\uFF0C\u706F\u7BB1" : showType === 3 ? "\uFF0C\u6D6E\u51FA" : "";
        human = `${verb} ${targets(["WidgetPaths", "panelobjectpaths"]).join("\u3001") || "(\u672A\u6307\u5B9A)"}\uFF08${duration}ms${where}\uFF09`;
        break;
      }
      case "InteractionMoveWidgetAction": {
        const move = bodyOf("MoveInfos");
        const mode = intOf(field(move, "MoveType"));
        const duration = intOf(field(move, "Duration"));
        type = mode === 0 ? "set-position" : "move";
        human = `${mode === 0 ? "\u79FB\u52A8\u5230" : "\u76F8\u5BF9\u79FB\u52A8"} ${targets(["WidgetPaths"]).join("\u3001") || "(\u672A\u6307\u5B9A)"} x=${literal(field(move, "XValue"))} y=${literal(field(move, "YValue"))}\uFF08${duration}ms\uFF09`;
        break;
      }
      case "InteractionSetPanelStateAction": {
        const state = bodyOf("SetStateInfos");
        const mode = intOf(field(state, "set-state-type"));
        const modes = { 0: "\u6307\u5B9A\u72B6\u6001", 1: "\u4E0B\u4E00\u72B6\u6001", 2: "\u4E0A\u4E00\u72B6\u6001", 3: "\u72B6\u6001\u503C", 4: "\u5F53\u524D\u72B6\u6001" };
        type = "set-panel-state";
        human = `\u8BBE\u7F6E\u9762\u677F ${targets(["PanelPaths"]).join("\u3001") || "(\u672A\u6307\u5B9A)"} ${modes[mode] ?? mode}` + (mode === 3 ? ` \u2192 ${literal(field(state, "state-value"))}` : "") + (field(state, "loop")?.value === true ? "\uFF0C\u5FAA\u73AF" : "");
        break;
      }
      case "InteractionSetPanelOrderAction": {
        const order = bodyOf("SetOrderInfos");
        type = "set-panel-order";
        human = `${field(order, "bring-to-front")?.value === true ? "\u7F6E\u4E8E\u9876\u5C42" : "\u7F6E\u4E8E\u5E95\u5C42"} ${targets(["PanelPaths"]).join("\u3001")}`;
        break;
      }
      case "InteractionSetWidgetSizeAction": {
        const size = bodyOf("SetSizeInfos");
        type = "set-size";
        human = `\u8BBE\u7F6E\u5C3A\u5BF8 ${targets(["WidgetPaths"]).join("\u3001")} w=${literal(field(size, "width"))} h=${literal(field(size, "height"))}`;
        break;
      }
      case "InteractionEnableDisableWidgetsAction": {
        const node = field(bodyOf("EnableDisableInfos"), "enable");
        const names = targets(["WidgetPaths"]).join("\u3001");
        if (node?.tag === 25) {
          type = node.value ? "enable" : "disable";
          human = `${node.value ? "\u542F\u7528" : "\u7981\u7528"} ${names}`;
        } else {
          const value = intOf(node);
          type = value === 0 ? "enable" : value === 1 ? "disable" : "toggle-enabled";
          human = `${value === 0 ? "\u542F\u7528" : value === 1 ? "\u7981\u7528" : "\u5207\u6362\u542F\u7528"} ${names}`;
        }
        break;
      }
      case "InteractionWaitAction": {
        type = "wait";
        human = `\u7B49\u5F85 ${intOf(field(action.body, "wait_time"))}ms`;
        break;
      }
      case "InteractionRotateWidgetAction": {
        const rotate = bodyOf("Infos");
        type = "rotate";
        human = `\u65CB\u8F6C ${targets(["Paths"]).join("\u3001")} ${literal(field(rotate, "Degree"))}\xB0`;
        break;
      }
      case "InteractionSetFocusOnWidgetAction": {
        type = "focus";
        human = `\u805A\u7126 ${targets(["WidgetPaths", "panelobjectpaths"]).join("\u3001")}`;
        break;
      }
      case "InterationActionSetFunction": {
        const fn = strOf(field(action.body, "SetFunction")) ?? "";
        if (fn === "SetGlobalVariableValue") {
          const block = graph.objects.get(field(action.body, "action")?.value);
          const call = graph.objects.get(field(block?.body ?? {}, "subexpressions")?.items?.[0]?.value);
          const args = field(call?.body ?? {}, "args")?.items ?? [];
          const variable = graph.objects.get(args[0]?.value);
          const variableName = strOf(field(variable?.body ?? {}, "variable-name")) ?? "(\u672A\u77E5\u53D8\u91CF)";
          type = "set-variable";
          human = `\u8BBE\u7F6E\u5168\u5C40\u53D8\u91CF ${variableName} = ${JSON.stringify(literal(args[1]) ?? "")}`;
        } else if (fn === "SetWidgetRichText") {
          const block = graph.objects.get(field(action.body, "action")?.value);
          const call = graph.objects.get(field(block?.body ?? {}, "subexpressions")?.items?.[0]?.value);
          const args = field(call?.body ?? {}, "args")?.items ?? [];
          const pathLiteral = graph.objects.get(args[0]?.value);
          const path = graph.objects.get(field(pathLiteral?.body ?? {}, "value")?.value);
          const targetId = field(path?.body ?? {}, "object-id")?.value;
          const target = resolveWidget(targetId);
          const value = graph.objects.get(args[1]?.value);
          const text = strOf(field(value?.body ?? {}, "value")) ?? "";
          const targetName = target ? widgetName(target) || `${shortType(target.className)}#${target.id}` : "(\u672A\u6307\u5B9A)";
          const identifier = (field(value?.body ?? {}, "variable-identifiers")?.items ?? []).map((item) => graph.objects.get(item.value)).find((candidate) => candidate?.className === "Axure:Expr:TextVariableIdentifier");
          let variableName = strOf(field(identifier?.body ?? {}, "Name"));
          let isDirectVariable = Boolean(variableName && text.includes(`[[${variableName}]]`));
          if (isDirectVariable && /^rpv\d+$/.test(variableName)) {
            const scopeEntry = (field(value?.body ?? {}, "scope")?.entries ?? []).find(([k]) => strOf(k) === variableName);
            const exprObj = scopeEntry ? graph.objects.get(scopeEntry[1]?.value) : void 0;
            if (exprObj?.className === "Axure:Expr:FCall" && strOf(field(exprObj.body, "function-name")) === "GetGlobalVariableValue") {
              const gv = graph.objects.get((field(exprObj.body, "args")?.items ?? [])[0]?.value);
              const resolvedVar = strOf(field(gv?.body ?? {}, "variable-name"));
              if (resolvedVar)
                variableName = resolvedVar;
            } else {
              isDirectVariable = false;
            }
          }
          if (isDirectVariable && variableName) {
            type = "set-rich-text-from-variable";
            human = `\u8BBE\u7F6E\u5BCC\u6587\u672C ${targetName} = \u5168\u5C40\u53D8\u91CF ${variableName}`;
          } else {
            type = "set-rich-text";
            const resolvedText = resolveStringLiteral(value) ?? text;
            human = `\u8BBE\u7F6E\u5BCC\u6587\u672C ${targetName} = ${JSON.stringify(resolvedText)}`;
          }
        } else {
          type = /SetText/i.test(fn) ? "set-text" : /Check/i.test(fn) ? "set-check" : /Select/i.test(fn) ? "set-selected" : "set-function";
          human = `${type} ${targets(["WidgetPaths", "panelobjectpaths"]).join("\u3001")}\uFF08${fn}\uFF09`;
        }
        break;
      }
      default: {
        const names = targets(["WidgetPaths", "panelobjectpaths", "PanelPaths", "Paths"]);
        human = names.length ? `${class_} \u2192 ${names.join("\u3001")}` : class_;
      }
    }
    return { type, className: class_, disabled, human };
  }
  function rawDump(graph, node, depth = 0, seen = /* @__PURE__ */ new Set()) {
    if (!node || depth > 12)
      return "\u2026";
    switch (node.tag) {
      case 1: {
        const out = {};
        for (const [key, value] of node.entries)
          out[key.text ?? `tag${key.tag}`] = rawDump(graph, value, depth + 1, seen);
        return out;
      }
      case 2:
        return node.items.map((item) => rawDump(graph, item, depth + 1, seen));
      case 8:
        return node.text;
      case 6:
        return node.value;
      case 3:
      case 22: {
        const target = graph.objects.get(node.value);
        if (!target)
          return { ref: node.value };
        if (seen.has(target.id))
          return { ref: `${target.className}#${target.id}`, circular: true };
        seen.add(target.id);
        return { ref: `${target.className}#${target.id}`, body: rawDump(graph, target.body, depth + 1, seen) };
      }
      case 19:
      case 16:
        return node.values;
      case 29:
        return `guid:${node.value}`;
      case 9:
        return { object: `${node.className}#${node.id}`, body: rawDump(graph, node.body, depth + 1, seen) };
      default:
        return node.value ?? `tag${node.tag}`;
    }
  }
  function readRp(file, { full = false, path = null, includeMasterWidgets = false, includeVectors = false } = {}) {
    const problems = [];
    const problem = (kind, message, extra = {}) => problems.push({ kind, message, ...extra });
    const version = detectFileVersion(file);
    const records = readRecords(file);
    const manifest = readManifest(file);
    const graphs = /* @__PURE__ */ new Map();
    let parseFailures = 0;
    for (const record of records) {
      if (!record.strings)
        continue;
      try {
        graphs.set(record.index, parsePayload(record));
      } catch (e) {
        parseFailures++;
        problem("unparseable-record", `${record.className} #${record.index} \u89E3\u6790\u5931\u8D25\uFF1A${e.message}`, { record: record.index });
      }
    }
    const recordByPackageGuid = /* @__PURE__ */ new Map();
    for (const record of records) {
      const guid = guidsOf(graphs.get(record.index))[1];
      if (guid)
        recordByPackageGuid.set(guid, record);
    }
    const recordByRel = new Map(records.map((r) => [r.offset - 8 - manifest.dataStart, r]));
    const packages = [];
    const walkManifest = (node, path2) => {
      for (const [key, child] of Object.entries(node.children ?? {})) {
        const rel = child.parts?.package;
        const record = rel === void 0 ? void 0 : recordByRel.get(rel);
        const entry = {
          key,
          guid: unguidKey(key),
          path: path2 ? `${path2}/${key}` : key,
          parts: child.parts ?? {},
          record: record?.index ?? null,
          className: record?.className ?? null,
          container: Object.keys(child.children ?? {}).length > 0
        };
        packages.push(entry);
        if (rel !== void 0 && !record) {
          problem("unreadable-record", `manifest \u767B\u8BB0\u4E86\u5305 ${key}\uFF08\u504F\u79FB ${rel}\uFF09\u4F46\u8BFB\u4E0D\u51FA\u8BB0\u5F55`, { key, offset: rel });
        }
        walkManifest(child, entry.path);
      }
    };
    walkManifest(manifest.value.root, "");
    const docRecord = records.find((r) => r.className === "Axure:DesignDocument");
    if (!docRecord)
      throw new Error(`No Axure:DesignDocument record \u2014 not a readable ${versionLabel(version)} file`);
    const docGraph = graphs.get(docRecord.index) ?? parsePayload(docRecord);
    const docRoot = docGraph.objects.get(docGraph.roots.find((n) => n.tag === 15)?.value);
    if (!docRoot)
      throw new Error("DesignDocument root object is missing");
    const packageInfos = /* @__PURE__ */ new Map();
    for (const item of field(docRoot.body, "PackageInfos")?.items ?? []) {
      const info = docGraph.objects.get(item.value);
      const values = pairValues(field(info?.body ?? {}, "package-id"));
      if (!values)
        continue;
      packageInfos.set(values[1], {
        name: strOf(field(info.body, "package-name")) ?? "(\u672A\u547D\u540D)",
        kind: docRecord.strings[values[0] - 1],
        className: info.className,
        guidIndex: values[1]
      });
    }
    const readTreeMap = (mapField, kind) => {
      const folders = [], items = [];
      const mapNode = docGraph.objects.get(field(docRoot.body, mapField)?.value);
      const nodeTable = field(mapNode?.body ?? {}, "node-table");
      const tree = docGraph.objects.get(field(mapNode?.body ?? {}, "tree")?.value);
      const metaOf = (nodeId) => {
        const entry = nodeTable?.entries?.find(([key]) => key.value === nodeId);
        const value = entry?.[1];
        const pair = pairValues(value);
        if (pair) {
          const info = packageInfos.get(pair[1]);
          return { label: info?.name ?? `(\u8282\u70B9#${nodeId})`, kind: info?.kind, guidIndex: info?.guidIndex, folder: false };
        }
        if (value?.tag === 3) {
          const folder = docGraph.objects.get(value.value);
          return { label: strOf(field(folder?.body ?? {}, "name")) ?? `(\u8282\u70B9#${nodeId})`, folder: true };
        }
        return { label: `(\u8282\u70B9#${nodeId})`, folder: false };
      };
      const visit = (node, trail) => {
        for (const item of field(node?.body ?? {}, "children")?.items ?? []) {
          const child = docGraph.objects.get(item.value);
          if (!child)
            continue;
          const meta = metaOf(child.id);
          if (meta.folder || (field(child.body, "children")?.items ?? []).length) {
            folders.push({ name: meta.label, folder: [...trail] });
            visit(child, [...trail, meta.label]);
            continue;
          }
          items.push({ name: meta.label, kind: meta.kind ?? kind, folder: [...trail], guidIndex: meta.guidIndex });
        }
      };
      if (tree)
        visit(tree, []);
      if (!items.length && !folders.length) {
        for (const info of packageInfos.values())
          if (info.kind === kind)
            items.push({ name: info.name, kind, folder: [], guidIndex: info.guidIndex });
      }
      return { items, folders };
    };
    const site = readTreeMap("sitemap", "Axure:Page");
    const masterMap = readTreeMap("mastermap", "Axure:Master");
    const pages = site.items, masters = masterMap.items;
    const globalVariables = [];
    const variableSet = [...docGraph.objects.values()].find((o) => o.className === "Axure:GlobalVariableSet");
    for (const item of field(variableSet?.body ?? {}, "global-variables")?.items ?? []) {
      const variable = docGraph.objects.get(item.value);
      if (!variable)
        continue;
      globalVariables.push({
        name: strOf(field(variable.body, "name")) ?? "",
        value: strOf(field(variable.body, "default-value")) ?? "",
        variableId: intOf(field(variable.body, "variable-id"))
      });
    }
    const panelStates = /* @__PURE__ */ new Map();
    const panelStateByRecord = /* @__PURE__ */ new Map();
    let panelStateRecords = 0;
    for (const record of records) {
      if (record.className !== "Axure:PanelState")
        continue;
      panelStateRecords++;
      const graph = graphs.get(record.index);
      if (!graph)
        continue;
      const guids = guidsOf(graph);
      const diagram = [...graph.objects.values()].find((o) => o.className === "Axure:PanelDiagram");
      const name = strOf(field(diagram?.body ?? {}, "Name"));
      const state = { name: name ?? "(\u672A\u547D\u540D\u72B6\u6001)", record: record.index };
      panelStateByRecord.set(record.index, state);
      for (const guid of [guids[1], guids[0]])
        if (guid && !panelStates.has(guid))
          panelStates.set(guid, state);
      if (!name)
        problem("unnamed-panel-state", `PanelState \u8BB0\u5F55 #${record.index} \u6CA1\u6709 Axure:PanelDiagram.Name`, { record: record.index });
    }
    const widgetsByGuid = /* @__PURE__ */ new Map();
    for (const g of graphs.values()) {
      const gs = guidsOf(g);
      for (const o of g.objects.values()) {
        if (isWidget(o) && gs[o.id - 1])
          widgetsByGuid.set(gs[o.id - 1], o);
      }
    }
    const containedWidgets = [];
    const graphRecords = new Map([...graphs].map(([index, graph]) => [graph, index]));
    const visitedDiagrams = /* @__PURE__ */ new Set();
    const visitedPanelStates = /* @__PURE__ */ new Set();
    const visitPanelState = (state, containerPath) => {
      if (!state || visitedPanelStates.has(state.record))
        return;
      const graph = graphs.get(state.record);
      if (!graph)
        return;
      visitedPanelStates.add(state.record);
      const diagram = [...graph.objects.values()].find((o) => o.className === "Axure:PanelDiagram");
      visitDiagram(graph, diagram, containerPath);
    };
    const visitWidgetContainers = (graph, object, containerPath) => {
      const owner = widgetName(object) || `#${object.id}`;
      const guids = guidsOf(graph);
      for (const pitem of field(object.body, "panel-diagrams")?.items ?? []) {
        const guidIndex = pairValues(pitem)?.[1] ?? pitem.value;
        const state = panelStates.get(guids[guidIndex - 1]);
        if (state)
          visitPanelState(state, [...containerPath, `${owner}(${state.name})`]);
      }
      const repeatable = graph.objects.get(field(object.body, "BaseDiagram")?.value);
      if (repeatable)
        visitDiagram(graph, repeatable, [...containerPath, `${owner}(\u884C\u6A21\u677F)`]);
    };
    const visitDiagram = (graph, diagram, containerPath) => {
      if (!diagram)
        return;
      const diagramKey = `${graphRecords.get(graph)}:${diagram.id}`;
      if (visitedDiagrams.has(diagramKey))
        return;
      visitedDiagrams.add(diagramKey);
      for (const item of field(diagram?.body ?? {}, "diagram-objects")?.items ?? []) {
        const object = graph.objects.get(item.value);
        if (!object || !isWidget(object))
          continue;
        const geo = geometryOf(graph, object);
        const vec = includeVectors ? vectorOf(object) : null;
        containedWidgets.push({
          id: object.id,
          guid: guidsOf(graph)[object.id - 1] || null,
          name: widgetName(object),
          type: shortType(object.className),
          className: object.className,
          text: textOf(field(object.body, "RichTextBlock") ?? field(object.body, "TextBlock")),
          x: geo.x,
          y: geo.y,
          w: geo.w,
          h: geo.h,
          ...vec ? vec : {},
          container: containerPath,
          record: graphRecords.get(graph) ?? null,
          ...includeMasterWidgets ? { interactions: readInteractions(graph, graph.objects.get(field(object.body, "InteractionMap")?.value), version, widgetsByGuid) } : {}
        });
        visitWidgetContainers(graph, object, containerPath);
      }
    };
    for (const record of records.filter((item) => item.className === "Axure:Page")) {
      const graph = graphs.get(record.index);
      if (!graph)
        continue;
      const page = [...graph.objects.values()].find((o) => o.className === "Axure:Page");
      const diagram = graph.objects.get(field(page?.body ?? {}, "diagram")?.value);
      for (const item of field(diagram?.body ?? {}, "diagram-objects")?.items ?? []) {
        const object = graph.objects.get(item.value);
        if (object && isWidget(object))
          visitWidgetContainers(graph, object, []);
      }
    }
    for (const record of records.filter((item) => includeMasterWidgets && item.className === "Axure:Master")) {
      const graph = graphs.get(record.index);
      if (!graph)
        continue;
      const master = [...graph.objects.values()].find((o) => o.className === "Axure:Master");
      const name = strOf(field(master?.body ?? {}, "name")) ?? `#${record.index}`;
      visitDiagram(graph, graph.objects.get(field(master?.body ?? {}, "diagram")?.value), [`\u6BCD\u7248:${name}`]);
    }
    for (const record of records.filter((item) => item.className === "Axure:PanelState")) {
      const state = panelStateByRecord.get(record.index);
      if (state && !visitedPanelStates.has(record.index))
        visitPanelState(state, [`\u9762\u677F\u72B6\u6001:${state.name}`]);
    }
    let danglingRefs = 0;
    let sentinelSlotsNonZero = 0;
    for (const record of records) {
      const graph = graphs.get(record.index);
      if (!graph)
        continue;
      const guidCount = guidsOf(graph).length;
      const bad = [];
      walkNodes(graph.roots, (node) => {
        if (node.tag !== 3)
          return;
        if (graph.objects.has(node.value))
          return;
        if (node.value >= 1 && node.value <= guidCount) {
          if ((guidsOf(graph)[node.value - 1] || "") !== "0".repeat(32))
            sentinelSlotsNonZero++;
          return;
        }
        bad.push(node.value);
      });
      if (bad.length) {
        danglingRefs += bad.length;
        problem("dangling-ref", `${record.className} #${record.index} \u6709 ${bad.length} \u4E2A\u60AC\u7A7A\u5F15\u7528`, { record: record.index, refs: bad.slice(0, 5) });
      }
    }
    const pageSummaries = [];
    let widgetCount = 0, panelCount = 0, interactionCount = 0, actionCount = 0, annotationCount = 0;
    const tally = (interactions) => {
      interactionCount += interactions.length;
      for (const ix of interactions)
        actionCount += ix.cases.reduce((n, c) => n + c.actions.length, 0);
    };
    for (const page of pages) {
      const record = page.guidIndex !== void 0 ? recordByPackageGuid.get(guidsOf(docGraph)[page.guidIndex - 1]) : void 0;
      const graph = record ? graphs.get(record.index) : void 0;
      if (!record || !graph) {
        problem("missing-page-record", `\u9875\u9762\u300C${page.name}\u300D\u627E\u4E0D\u5230\u53EF\u89E3\u6790\u7684\u8BB0\u5F55`, { page: page.name });
        pageSummaries.push({ name: page.name, folder: page.folder, record: record?.index ?? null, widgets: [], interactions: [], counts: { widgets: 0, dynamicPanels: 0, interactions: 0, namedWidgets: 0, annotations: 0 } });
        continue;
      }
      const guids = guidsOf(graph);
      const pageObject = [...graph.objects.values()].find((o) => o.className === "Axure:Page");
      const annotationIndex = readAnnotations(graph);
      const widgets = [];
      for (const object of graph.objects.values()) {
        if (!isWidget(object))
          continue;
        widgetCount++;
        const geo = geometryOf(graph, object);
        const vec = includeVectors ? vectorOf(object) : null;
        const widget = {
          id: object.id,
          guid: guids[object.id - 1] || null,
          name: widgetName(object),
          type: shortType(object.className),
          className: object.className,
          x: geo.x,
          y: geo.y,
          w: geo.w,
          h: geo.h,
          text: textOf(field(object.body, "RichTextBlock") ?? field(object.body, "TextBlock")),
          ...vec ? vec : {}
        };
        const panel = field(object.body, "panel-diagrams");
        if (panel) {
          panelCount++;
          widget.panel = (panel.items ?? []).map((item) => {
            const guidIndex = pairValues(item)?.[1] ?? item.value;
            const guid = guids[guidIndex - 1];
            const state = guid ? panelStates.get(guid) : void 0;
            if (!state) {
              problem("unresolved-panel-state", `\u9875\u9762\u300C${page.name}\u300D\u9762\u677F\u300C${widget.name}\u300D\u7684\u72B6\u6001 ${guidIndex} \u89E3\u6790\u4E0D\u5230 PanelState \u8BB0\u5F55`, { page: page.name, widget: widget.name, guidIndex });
            }
            return { name: state?.name ?? `(\u72B6\u6001 ${guidIndex})`, guidIndex, record: state?.record ?? null };
          });
        }
        const mapNode = graph.objects.get(field(object.body, "InteractionMap")?.value);
        const interactions = readInteractions(graph, mapNode, version, widgetsByGuid);
        if (interactions.length) {
          tally(interactions);
          widget.interactions = interactions;
        }
        const widgetNotes = annotationIndex.get(object.id);
        if (widgetNotes?.length) {
          widget.notes = widgetNotes;
          annotationCount += widgetNotes.length;
        }
        if (full)
          widget.raw = rawDump(graph, object.body);
        widgets.push(widget);
      }
      const pageInteractions = readInteractions(graph, graph.objects.get(field(pageObject?.body ?? {}, "interactionmap")?.value), version, widgetsByGuid);
      tally(pageInteractions);
      const pageNotes = pageObject ? annotationIndex.get(pageObject.id) : void 0;
      if (pageNotes?.length)
        annotationCount += pageNotes.length;
      pageSummaries.push({
        name: page.name,
        folder: page.folder,
        record: record.index,
        interactions: pageInteractions,
        ...pageNotes?.length ? { notes: pageNotes } : {},
        widgets,
        counts: {
          widgets: widgets.length,
          dynamicPanels: widgets.filter((w) => w.panel).length,
          interactions: widgets.reduce((n, w) => n + (w.interactions?.length ?? 0), 0) + pageInteractions.length,
          namedWidgets: widgets.filter((w) => w.name).length,
          annotations: widgets.reduce((n, w) => n + (w.notes?.length ?? 0), 0) + (pageNotes?.length ?? 0)
        }
      });
    }
    const duplicates = [];
    {
      const byName = /* @__PURE__ */ new Map();
      const note = (name, where) => {
        if (!name)
          return;
        if (!byName.has(name))
          byName.set(name, []);
        byName.get(name).push(where);
      };
      const pageNames = /* @__PURE__ */ new Map();
      for (const p of pages)
        pageNames.set(p.name, (pageNames.get(p.name) ?? 0) + 1);
      for (const [name, count] of pageNames)
        if (count > 1)
          problem("duplicate-name", `\u9875\u9762\u540D\u5B57\u300C${name}\u300D\u6709 ${count} \u5904\uFF08\u4FEE\u6539\u524D\u5FC5\u987B\u6D88\u6B67\uFF09`, { name });
      const widgets = new Map([
        ...pageSummaries.flatMap((p) => p.widgets.map((w) => [`${p.record}:${w.id}`, { ...w, record: p.record, container: [p.name] }])),
        ...containedWidgets.map((w) => [`${w.record}:${w.id}`, w])
      ]);
      for (const w of widgets.values())
        if (!w.container[0]?.startsWith("\u6BCD\u7248:"))
          note(w.name, `${w.container.join("/")}#${w.id}(\u8BB0\u5F55${w.record})`);
      for (const [name, wheres] of byName) {
        if (wheres.length > 1)
          duplicates.push({ name, locations: wheres });
      }
    }
    return {
      path,
      version,
      format: `${versionLabel(version)} .rp`,
      bytes: file.length,
      dataStart: manifest.dataStart,
      records: {
        total: records.length,
        parsed: graphs.size,
        xml: records.filter((r) => r.className.startsWith("xml:")).map((r) => r.className),
        unparseable: parseFailures
      },
      packages,
      sitemap: {
        pages: pages.map((p) => ({ name: p.name, folder: p.folder, guidIndex: p.guidIndex })),
        masters: masters.map((m) => ({ name: m.name, folder: m.folder, guidIndex: m.guidIndex })),
        folders: site.folders,
        masterFolders: masterMap.folders
      },
      globalVariables,
      containedWidgets,
      duplicates,
      pages: pageSummaries,
      counts: {
        packages: packages.length,
        pages: pages.length,
        masters: masters.length,
        widgets: widgetCount,
        dynamicPanels: panelCount,
        panelStates: panelStateRecords,
        interactions: interactionCount,
        actions: actionCount,
        annotations: annotationCount,
        globalVariables: globalVariables.length,
        danglingRefs,
        sentinelSlotsNonZero,
        problems: problems.length
      },
      problems
    };
  }
  var humanBytes = (n) => n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`;
  var indent = (text, pad) => text.split("\n").map((line) => pad + line).join("\n");
  function formatRpSummary(rp, { full = false } = {}) {
    const lines = [];
    lines.push(`# ${rp.path ?? "(buffer)"}  \uFF08${humanBytes(rp.bytes)}\uFF0Cmanifest dataStart=${rp.dataStart}\uFF09`);
    lines.push(`\u8BB0\u5F55 ${rp.records.total} \u6761\uFF08\u53EF\u89E3\u6790 ${rp.records.parsed}${rp.records.xml.length ? `\uFF0CXML\uFF1A${rp.records.xml.join(", ")}` : ""}\uFF09\u3001\u5305 ${rp.counts.packages} \u4E2A`);
    lines.push("");
    lines.push("## manifest \u5305\u5217\u8868");
    for (const p of rp.packages) {
      const parts = Object.entries(p.parts).map(([k, v]) => `${k}@${v}`).join(" ");
      const parent = p.path.includes("/") ? `  \u2190 ${p.path.split("/").slice(0, -1).join("/")}` : "";
      lines.push(`  ${p.guid}  ${(p.className ?? "(\u8BFB\u4E0D\u51FA)").padEnd(46)} ${p.container ? "[\u5BB9\u5668] " : ""}${parts}${parent}`);
    }
    lines.push("");
    lines.push("## \u7AD9\u70B9\u5730\u56FE");
    if (!rp.sitemap.pages.length && !rp.sitemap.masters.length)
      lines.push("  \uFF08\u7A7A\uFF09");
    for (const p of rp.sitemap.pages)
      lines.push(`  \u25B8 \u9875\u9762 ${p.name}${p.folder.length ? `  \uFF08${p.folder.join(" / ")}\uFF09` : ""}  guid#${p.guidIndex}`);
    for (const m of rp.sitemap.masters)
      lines.push(`  \u25B8 \u6BCD\u7248 ${m.name}${m.folder.length ? `  \uFF08${m.folder.join(" / ")}\uFF09` : ""}  guid#${m.guidIndex}`);
    if (rp.sitemap.folders.length)
      lines.push(`  \uFF08\u9875\u9762\u6587\u4EF6\u5939\uFF1A${rp.sitemap.folders.map((f) => f.name).join("\u3001")}\uFF09`);
    if (rp.sitemap.masterFolders.length)
      lines.push(`  \uFF08\u6BCD\u7248\u6587\u4EF6\u5939\uFF1A${rp.sitemap.masterFolders.map((f) => f.name).join("\u3001")}\uFF09`);
    lines.push("");
    lines.push("## \u5168\u5C40\u53D8\u91CF");
    if (!rp.globalVariables.length)
      lines.push("  \uFF08\u65E0\uFF09");
    for (const v of rp.globalVariables)
      lines.push(`  ${v.name} = ${JSON.stringify(v.value)}${v.variableId !== void 0 ? `   [id ${v.variableId}]` : ""}`);
    lines.push("");
    lines.push("## \u5BB9\u5668\u5185\u5143\u4EF6\uFF08\u9762\u677F\u72B6\u6001 / \u4E2D\u7EE7\u5668\u884C\u6A21\u677F\uFF0C\u9012\u5F52\uFF09");
    if (!rp.containedWidgets.length)
      lines.push("  \uFF08\u65E0\uFF09");
    for (const w of rp.containedWidgets) {
      const label = w.name ? `\u300C${w.name}\u300D` : `(#${w.id})`;
      const num = (v) => typeof v === "number" ? Number(v.toFixed(2)) : v;
      const geo = [w.x, w.y, w.w, w.h].some((v) => v !== null && v !== void 0) ? `x=${num(w.x)} y=${num(w.y)} w=${num(w.w)} h=${num(w.h)}` : "\u65E0\u51E0\u4F55\u4FE1\u606F";
      lines.push(`  - ${label} ${w.type}  ${geo}  \u2190 ${w.container.join(" / ")}`);
      if (w.text)
        lines.push(`      \u6587\u672C\uFF1A${JSON.stringify(w.text.length > 120 ? `${w.text.slice(0, 120)}\u2026` : w.text)}`);
    }
    lines.push("");
    lines.push("## \u91CD\u540D\u6E05\u5355\uFF08\u6B67\u4E49\u505C\u673A\u5224\u636E\uFF09");
    if (!rp.duplicates.length)
      lines.push("  \uFF08\u65E0\u91CD\u540D\uFF09");
    else
      for (const d of rp.duplicates)
        lines.push(`  \u26A0\uFE0F \u300C${d.name}\u300D\xD7 ${d.locations.length}: ${d.locations.join(" | ")}`);
    lines.push("");
    lines.push("## \u9875\u9762\u660E\u7EC6");
    for (const page of rp.pages) {
      lines.push(`### ${page.name}${page.folder.length ? `  \uFF08${page.folder.join(" / ")}\uFF09` : ""}  \u8BB0\u5F55#${page.record ?? "?"}  widget ${page.counts.widgets} \u4E2A`);
      for (const ix of page.interactions ?? []) {
        lines.push(`  [\u9875\u9762\u4EA4\u4E92] ${ix.event}${ix.disabled ? "\uFF08\u5DF2\u7981\u7528\uFF09" : ""} \u2192 ${ix.cases.flatMap((c) => c.actions.map((a) => a.human)).join(" \u2192 ") || "(\u65E0\u7528\u4F8B)"}`);
      }
      for (const w of page.widgets ?? []) {
        const hasGeo = [w.x, w.y, w.w, w.h].some((v) => v !== null && v !== void 0);
        const num = (v) => typeof v === "number" ? Number(v.toFixed(2)) : v;
        const label = w.name ? `\u300C${w.name}\u300D` : `(#${w.id})`;
        lines.push(`  - ${label} ${w.type}  ${hasGeo ? `x=${num(w.x)} y=${num(w.y)} w=${num(w.w)} h=${num(w.h)}` : "\u65E0\u51E0\u4F55\u4FE1\u606F"}`);
        if (w.text)
          lines.push(`      \u6587\u672C\uFF1A${JSON.stringify(w.text.length > 120 ? `${w.text.slice(0, 120)}\u2026` : w.text)}`);
        if (w.panel)
          lines.push(`      \u52A8\u6001\u9762\u677F\uFF08${w.panel.length} \u4E2A\u72B6\u6001\uFF09\uFF1A${w.panel.map((s) => s.name).join(" | ")}`);
        for (const ix of w.interactions ?? []) {
          lines.push(`      \u4EA4\u4E92 ${ix.event}${ix.disabled ? "\uFF08\u5DF2\u7981\u7528\uFF09" : ""}`);
          for (const c of ix.cases) {
            if (c.description)
              lines.push(`        \u7528\u4F8B\u300C${c.description}\u300D`);
            for (const a of c.actions)
              lines.push(`          \xB7 ${a.human}${a.disabled ? "\uFF08\u5DF2\u7981\u7528\uFF09" : ""}`);
          }
        }
        if (full && w.raw)
          lines.push(indent(JSON.stringify(w.raw, null, 1), "      "));
      }
      lines.push("");
    }
    lines.push("## \u7EDF\u8BA1");
    lines.push(`  ${Object.entries(rp.counts).map(([k, v]) => `${k}=${v}`).join("  ")}`);
    lines.push("");
    lines.push("## \u95EE\u9898\u6E05\u5355");
    if (!rp.problems.length)
      lines.push("  \u2705 \u65E0\uFF08\u8BB0\u5F55\u5168\u90E8\u53EF\u89E3\u6790\u3001\u5F15\u7528\u5B8C\u6574\uFF09");
    else
      for (const p of rp.problems)
        lines.push(`  \u26A0\uFE0F [${p.kind}] ${p.message}`);
    return lines.join("\n");
  }
  if (process.argv[1] === fileURLToPath(import_meta2.url)) {
    const args = process.argv.slice(2);
    const flags = new Set(args.filter((a) => a.startsWith("--")));
    const positional = args.filter((a) => !a.startsWith("--"));
    const target = positional[0];
    if (!target) {
      console.error("Usage: node rp-read.mjs <file.rp> [--json] [--full] [--include-master-widgets]");
      console.error("  --json  JSON \u8F93\u51FA\uFF08\u9ED8\u8BA4\u4EBA\u8BFB\u6458\u8981\uFF09");
      console.error("  --full  \u9644\u6BCF\u4E2A widget \u7684\u539F\u59CB\u5B57\u6BB5 dump");
      console.error("  --include-master-widgets  \u9644\u5171\u4EAB\u6BCD\u7248\u5B9A\u4E49\u4E2D\u7684\u5143\u4EF6\u53CA\u5BB9\u5668\u4EA4\u4E92");
      process.exit(1);
    }
    const rp = readRp(readFileSync(target), { full: flags.has("--full"), path: target, includeMasterWidgets: flags.has("--include-master-widgets") });
    console.log(flags.has("--json") ? JSON.stringify(rp, null, 2) : formatRpSummary(rp, { full: flags.has("--full") }));
  }

  // entry.mjs
  function inspectRp(bytes) {
    const buffer = import_buffer3.Buffer.isBuffer(bytes) ? bytes : import_buffer3.Buffer.from(bytes.buffer ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) : bytes);
    return readRp(buffer);
  }
  return __toCommonJS(entry_exports);
})();
