// Maps demo image keys to uploaded assets. User uploads are stored as data URLs.
import biryani from "@/assets/biryani.jpg.asset.json";
import tehari from "@/assets/tehari.jpg.asset.json";
import kacchi from "@/assets/kacchi.jpg.asset.json";
import roast from "@/assets/roast.jpg.asset.json";
import khichuri from "@/assets/khichuri.jpg.asset.json";
import room1 from "@/assets/room1.jpg.asset.json";
import room2 from "@/assets/room2.jpg.asset.json";
import fan from "@/assets/fan.jpg.asset.json";
import fridge from "@/assets/fridge.jpg.asset.json";
import mattress from "@/assets/mattress.jpg.asset.json";
import cookware from "@/assets/cookware.jpg.asset.json";
import table from "@/assets/table.jpg.asset.json";

const map: Record<string, string> = {
  biryani: biryani.url, tehari: tehari.url, kacchi: kacchi.url, roast: roast.url, khichuri: khichuri.url,
  room1: room1.url, room2: room2.url, fan: fan.url, fridge: fridge.url, mattress: mattress.url,
  cookware: cookware.url, table: table.url, receipt: cookware.url,
};

export function resolveImage(img: string | null | undefined): string | null {
  if (!img) return null;
  if (img.startsWith("data:") || img.startsWith("http") || img.startsWith("/")) return img;
  return map[img] ?? null;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
