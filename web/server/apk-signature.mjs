import { createHash, sign } from "node:crypto";
import { crc32, inflateRawSync } from "node:zlib";

const oneMiB = 1024 * 1024;
const v2BlockId = 0x7109871a;
const rsaSha256 = 0x0103;
const signingMagic = Buffer.from("APK Sig Block 42");

function uint32(value) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32LE(value);
  return buffer;
}

function uint64(value) {
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64LE(BigInt(value));
  return buffer;
}

function prefixed(...parts) {
  return Buffer.concat([uint32(parts.reduce((size, part) => size + part.length, 0)), ...parts]);
}

function readDirectory(template) {
  // This is an unsigned ZIP produced by the Android template build.
  const end = Buffer.from(template.subarray(-22));
  const start = end.readUInt32LE(16);
  const size = end.readUInt32LE(12);
  const count = end.readUInt16LE(10);
  if (end.readUInt32LE(0) !== 0x06054b50 || end.readUInt16LE(20) !== 0 ||
      start + size !== template.length - end.length || count >= 0xfffa) {
    throw new Error("Invalid FullMart APK template");
  }
  const entries = new Map();
  let position = start;
  for (let i = 0; i < count; i++) {
    if (template.readUInt32LE(position) !== 0x02014b50) throw new Error("Invalid APK entry");
    const nameLength = template.readUInt16LE(position + 28);
    const extraLength = template.readUInt16LE(position + 30);
    const commentLength = template.readUInt16LE(position + 32);
    const name = template.toString("utf8", position + 46, position + 46 + nameLength);
    const next = position + 46 + nameLength + extraLength + commentLength;
    entries.set(name, template.subarray(position, next));
    position = next;
  }
  if (entries.size !== count || position !== start + size) throw new Error("Invalid APK directory");
  return { start, entries, end };
}

function readZipEntry(template, entry) {
  const start = entry.readUInt32LE(42);
  const dataStart = start + 30 + template.readUInt16LE(start + 26) + template.readUInt16LE(start + 28);
  const data = template.subarray(dataStart, dataStart + entry.readUInt32LE(20));
  const method = entry.readUInt16LE(10);
  if (method === 0) return Buffer.from(data);
  if (method === 8) return inflateRawSync(data, { maxOutputLength: 32768 });
  throw new Error("Unexpected APK entry compression");
}

function versionedManifest(template, entry, brand) {
  // Reuse the reserved UTF-16 string pool slot. Offsets, resource IDs and
  // attribute structure stay identical to those produced by AAPT2.
  const manifest = readZipEntry(template, entry);
  const marker = Buffer.from("SHOTLIN FULLMART DEMO LABEL RESERVED FOR CUSTOMER BRANDING", "utf16le");
  const label = Buffer.from(brand ? brand + " · Shotlin" : "FullMart Demo · Shotlin", "utf16le");
  const slot = manifest.indexOf(marker);
  if (slot < 2 || manifest.readUInt16LE(slot - 2) !== marker.length / 2 || label.length > marker.length) {
    throw new Error("Invalid Android launcher label slot");
  }
  manifest.writeUInt16LE(label.length / 2, slot - 2);
  manifest.fill(0, slot, slot + marker.length);
  label.copy(manifest, slot);
  return manifest;
}

function newEntry(path, data, entryStart) {
  const name = Buffer.from(path);
  const checksum = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(33, 12); // DOS date: 1980-01-01.
  local.writeUInt32LE(checksum, 14);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);

  const padding = (4 - (entryStart + local.length + name.length) % 4) % 4;
  const extra = Buffer.alloc(padding ? padding + 4 : 0);
  if (padding) {
    extra.writeUInt16LE(0xb001);
    extra.writeUInt16LE(padding, 2);
    local.writeUInt16LE(extra.length, 28);
  }
  const index = Buffer.alloc(46);
  index.writeUInt32LE(0x02014b50);
  index.writeUInt16LE(20, 4);
  index.writeUInt16LE(20, 6);
  index.writeUInt16LE(33, 14);
  index.writeUInt32LE(checksum, 16);
  index.writeUInt32LE(data.length, 20);
  index.writeUInt32LE(data.length, 24);
  index.writeUInt16LE(name.length, 28);
  index.writeUInt32LE(entryStart, 42);
  return { local: Buffer.concat([local, name, extra, data]), index: Buffer.concat([index, name]) };
}

function addConfiguration(template, config) {
  const { start, entries, end } = readDirectory(template);
  const manifest = "AndroidManifest.xml";
  const icon = "res/drawable/fullmart.png";
  // Keep local offsets for all unchanged entries and point the directory to
  // the new manifest, icon and configuration entries before signing the ZIP.
  const updated = new Map([
    [manifest, versionedManifest(template, entries.get(manifest), config.brand)],
    ["assets/fullmart-preview/configuration.json", Buffer.from(JSON.stringify(config))],
  ]);
  if (config.logo) {
    if (!entries.has(icon)) throw new Error("Missing Android launcher icon resource");
    updated.set(icon, Buffer.from(config.logo.split(",")[1], "base64"));
  }
  const parts = [template.subarray(0, start)];
  let length = start;
  for (const [path, data] of updated) {
    const record = newEntry(path, data, length);
    entries.set(path, record.index);
    parts.push(record.local);
    length += record.local.length;
  }
  const contents = Buffer.concat(parts, length);
  const directory = Buffer.concat([...entries.values()]);
  end.writeUInt16LE(entries.size, 8);
  end.writeUInt16LE(entries.size, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(contents.length, 16);
  return { contents, directory, end };
}

function digestSections(sections) {
  // Android APK Signature Scheme v2 uses one SHA-256 digest per 1 MiB chunk,
  // restarting the chunk boundary at the start of each protected section.
  const digests = [];
  for (const section of sections) {
    for (let offset = 0; offset < section.length; offset += oneMiB) {
      const chunk = section.subarray(offset, offset + oneMiB);
      digests.push(createHash("sha256").update(Buffer.from([0xa5]))
        .update(uint32(chunk.length)).update(chunk).digest());
    }
  }
  return createHash("sha256").update(Buffer.from([0x5a]))
    .update(uint32(digests.length)).update(Buffer.concat(digests)).digest();
}

export function signConfiguredApk(template, config, { key, certificate }) {
  const { contents, directory, end } = addConfiguration(template, config);
  const digest = digestSections([contents, directory, end]);
  const signedData = Buffer.concat([
    prefixed(prefixed(uint32(rsaSha256), prefixed(digest))),
    prefixed(prefixed(certificate.raw)),
    prefixed(),
  ]);
  const signature = sign("sha256", signedData, key);
  const publicKey = certificate.publicKey.export({ format: "der", type: "spki" });
  const signer = prefixed(
    prefixed(signedData),
    prefixed(prefixed(uint32(rsaSha256), prefixed(signature))),
    prefixed(publicKey),
  );
  const v2 = prefixed(signer);
  const pairId = uint32(v2BlockId);
  const pairSize = uint64(pairId.length + v2.length);
  const blockSize = uint64(pairSize.length + pairId.length + v2.length + 8 + signingMagic.length);
  const signingBlock = Buffer.concat([blockSize, pairSize, pairId, v2, blockSize, signingMagic]);

  // The hash above used the directory offset before the signing block.
  end.writeUInt32LE(contents.length + signingBlock.length, 16);
  return [contents, signingBlock, directory, end];
}
