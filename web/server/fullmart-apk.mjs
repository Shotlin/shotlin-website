import { execFileSync } from "node:child_process";
import { createPrivateKey, X509Certificate } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fullmartConfiguration } from "./fullmart-config.mjs";
import { signConfiguredApk } from "./apk-signature.mjs";

const templateUrl = new URL("./assets/fullmart-android.apk", import.meta.url);

export function canDownloadApk(localDirectory) {
  return Boolean(statSync(templateUrl, { throwIfNoEntry: false })?.isFile() && (
    localDirectory || (process.env.FULLMART_APK_SIGNING_KEY && process.env.FULLMART_APK_SIGNING_CERT)
  ));
}

function localIdentity(directory) {
  const target = join(directory, "android-demo-signer");
  if (!statSync(target, { throwIfNoEntry: false })) {
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    const staging = mkdtempSync(join(directory, ".android-signer-"));
    try {
      execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-sha256", "-days", "3650",
        "-subj", "/CN=Shotlin Local FullMart Demo/", "-keyout", join(staging, "key.pem"),
        "-out", join(staging, "certificate.pem")], { stdio: "ignore", timeout: 15000 });
      try { renameSync(staging, target); } catch (error) {
        if (!statSync(target, { throwIfNoEntry: false })) throw error;
      }
    } finally {
      rmSync(staging, { recursive: true, force: true });
    }
  }
  return [readFileSync(join(target, "key.pem")), readFileSync(join(target, "certificate.pem"))];
}

function identity(localDirectory) {
  const [keyPem, certificatePem] = localDirectory
    ? localIdentity(localDirectory)
    : [process.env.FULLMART_APK_SIGNING_KEY, process.env.FULLMART_APK_SIGNING_CERT]
      .map((value) => value.replace(/\\n/g, "\n"));
  const key = createPrivateKey(keyPem);
  const certificate = new X509Certificate(certificatePem);
  const validDates = Date.now() >= Date.parse(certificate.validFrom) && Date.now() <= Date.parse(certificate.validTo);
  if (key.asymmetricKeyType !== "rsa" || key.asymmetricKeyDetails.modulusLength < 2048 ||
      !certificate.checkPrivateKey(key) || !validDates) throw new Error("Invalid FullMart demo signer");
  return { key, certificate };
}

export async function sendFullmartApk(res, quote, localDirectory) {
  const parts = signConfiguredApk(readFileSync(templateUrl), fullmartConfiguration(quote), identity(localDirectory));
  res.setHeader("Content-Type", "application/vnd.android.package-archive");
  const filename = (quote.design.brand || "FullMart").normalize("NFKD").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "FullMart";
  res.setHeader("Content-Disposition", `attachment; filename="${filename}-Shotlin-${quote.quoteNumber}.apk"`);
  // Stream large APKs through Vercel without buffering the response there.
  function* chunks() {
    for (const part of parts) {
      for (let offset = 0; offset < part.length; offset += 256 * 1024) {
        yield part.subarray(offset, offset + 256 * 1024);
      }
    }
  }
  await pipeline(Readable.from(chunks()), res);
}
