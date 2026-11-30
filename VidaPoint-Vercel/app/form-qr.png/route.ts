import QRCode from "qrcode";
import { origin } from "../site-origin";

export const dynamic = "force-static";
export async function GET() {
  const png = await QRCode.toBuffer(origin + "/request", {width:480, margin:4});
  return new Response(new Uint8Array(png), {headers:{"Content-Type":"image/png"}});
}
